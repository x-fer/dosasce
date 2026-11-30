// Strips source metadata in `images/`, builds responsive AVIF/WebP variants (and a link preview JPEG for covers) into `public/`
// and writes `app/config/images.json`, which the components read URLs from. `--check` writes nothing and exits 1 on any problem.
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, extname, join, relative } from "node:path";
import sharp from "sharp";

const ROOT = join(import.meta.dirname, "..");
const SOURCE_DIR = join(ROOT, "images");
const PUBLIC_DIR = join(ROOT, "public");
const MANIFEST = join(ROOT, "app/config/images.json");
const isCheck = process.argv.includes("--check");

/** Encoder settings per kind of image, tuned with SSIMULACRA2 to look like the source. */
const PHOTO = {
  avif: { quality: 80, effort: 6 },
  webp: { quality: 90, effort: 6, smartSubsample: true },
};
const LOGO = {
  avif: { quality: 80, effort: 6 },
  webp: { quality: 90, effort: 6, smartSubsample: true },
};
const ILLUSTRATION = {
  avif: { quality: 75, effort: 6 },
  webp: { nearLossless: true, quality: 60, effort: 6 },
};
const DIAGRAM = {
  avif: { quality: 80, effort: 6 },
  webp: { lossless: true, effort: 6 },
};
const OG = { width: 1200, height: 630, quality: 82 };
const RASTER = /\.(jpe?g|png|webp|avif|gif)$/i;
const SOURCE = /\.(jpe?g|png)$/;
const COVER_FIELD = /^cover:\s*["']?([^"'\s]+)["']?\s*$/gm;
const MARKDOWN_IMAGE = /!\[[^\]]*\]\((\/[^)\s]+)(?:\s+"[^"]*")?\)/g;
const VARIANT = /-(\d+|og)\.(avif|webp|jpg)$/;
const SAFE_PATH = /^[\w/.-]+$/;
const COVER = /\/cover\.\w+$/;

/** Width ladder (or heights, for sponsor logos) and encoder settings by public path. */
const ladder = (path) =>
  path === "/images/santa-logo-full.png"
    ? { widths: [350, 700], ...LOGO }
    : path.startsWith("/images/")
      ? { widths: [256, 512], ...ILLUSTRATION }
      : path.startsWith("/sponsors/")
        ? { heights: [80, 160], ...LOGO }
        : COVER.test(path)
          ? { widths: [640, 800, 960, 1080, 1280, 1600], hasOg: true, ...PHOTO }
          : { widths: [480, 960, 1440], ...DIAGRAM };

const walk = (dir, filter = RASTER) =>
  existsSync(dir)
    ? readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter(
          (e) => e.isFile() && e.name !== ".DS_Store" && filter.test(e.name),
        )
        .map((e) => join(e.parentPath, e.name))
    : [];

const sha256 = (data) => createHash("sha256").update(data).digest("hex");
const base = (path) => path.slice(0, -extname(path).length);

const errors = [];
const fail = (message) => errors.push(message);

const oldManifest = existsSync(MANIFEST)
  ? JSON.parse(readFileSync(MANIFEST, "utf8"))
  : {};
const manifest = {};
const expected = new Set();
const bases = new Map();

const toPath = (file) => `/${relative(SOURCE_DIR, file).split("\\").join("/")}`;
const sources = walk(SOURCE_DIR, /./)
  .toSorted((a, b) => (toPath(a) < toPath(b) ? -1 : 1))
  .filter((file) => {
    const path = toPath(file);
    const isValid = SAFE_PATH.test(path) && SOURCE.test(path);
    if (!isValid)
      fail(
        `${JSON.stringify(path)}: use a lowercase .jpg, .jpeg or .png named with only A-Z, a-z, 0-9, -, _ and .`,
      );
    return isValid;
  });
if (!isCheck) {
  const { clean } = await import("./metadata.mjs");
  for (const [file, reason] of await clean(sources))
    fail(`${toPath(file)}: ${reason}`);
}

for (const file of sources) {
  const path = toPath(file);
  if (bases.has(base(path))) {
    fail(`${bases.get(base(path))} and ${path} would share variants`);
    continue;
  }
  bases.set(base(path), path);
  const rung = ladder(path);
  const { width, height } = (await sharp(file).metadata()).autoOrient;
  const steps =
    rung.widths ?? rung.heights.map((h) => Math.round((h * width) / height));
  const widths = steps.filter((w) => w <= width);
  if (width < Math.max(...steps) && !widths.includes(width)) {
    if (width < (widths.at(-1) ?? 0) * 1.1) widths.pop();
    widths.push(width);
  }

  const hash = sha256(readFileSync(file));
  const settings = sha256(
    JSON.stringify({ rung, OG: rung.hasOg ? OG : undefined }),
  ).slice(0, 16);
  const variant = `${base(path)}-{w}.{format}`;
  const og = rung.hasOg ? `${base(path)}-og.jpg` : undefined;
  const entry = { width, height, widths, variant, og, hash, settings };
  manifest[path] = entry;

  const outputs = widths.flatMap((w) =>
    ["avif", "webp"].map((fmt) => ({
      file: join(
        PUBLIC_DIR,
        variant.replace("{w}", w).replace("{format}", fmt),
      ),
      width: w,
      height: Math.round((w * height) / width),
      make: () => {
        const image = sharp(file)
          .autoOrient()
          .resize({ width: w, withoutEnlargement: true });
        return fmt === "avif" ? image.avif(rung.avif) : image.webp(rung.webp);
      },
    })),
  );
  if (rung.hasOg) {
    outputs.push({
      file: join(PUBLIC_DIR, og),
      width: OG.width,
      height: OG.height,
      make: () =>
        sharp(file)
          .autoOrient()
          .resize({ width: OG.width, height: OG.height, fit: "cover" })
          .jpeg({ quality: OG.quality, mozjpeg: true }),
    });
  }

  const old = oldManifest[path];
  const isFresh = old?.hash === hash && old.settings === settings;
  if (isCheck && !isFresh)
    fail(`${path}: manifest entry missing or stale, run \`pnpm images:fix\``);

  for (const out of outputs) {
    expected.add(out.file);
    const name = relative(ROOT, out.file);
    const m =
      (isCheck || isFresh) && existsSync(out.file)
        ? await sharp(out.file).metadata()
        : undefined;
    if (m && m.width === out.width && Math.abs(m.height - out.height) <= 1)
      continue;
    if (isCheck) {
      fail(
        m
          ? `${name}: ${m.width}x${m.height}, expected ${out.width}x${out.height}`
          : `${name}: missing`,
      );
      continue;
    }
    mkdirSync(dirname(out.file), { recursive: true });
    await out.make().toFile(out.file);
    console.log(`wrote ${name}`);
  }
}

const sourceBases = new Set(
  [...Object.keys(oldManifest), ...Object.keys(manifest)].map((p) =>
    join(PUBLIC_DIR, base(p)),
  ),
);

for (const file of walk(PUBLIC_DIR)) {
  const name = relative(ROOT, file);
  if (
    VARIANT.test(file) &&
    sourceBases.has(file.replace(VARIANT, "")) &&
    !expected.has(file)
  ) {
    if (isCheck) fail(`${name}: orphaned variant`);
    else {
      rmSync(file);
      console.log(`deleted ${name}`);
    }
  }
}

for (const file of readdirSync(join(ROOT, "content"), { recursive: true })) {
  if (!file.endsWith(".md")) continue;
  const text = readFileSync(join(ROOT, "content", file), "utf8");
  const covers = [...text.matchAll(COVER_FIELD)].map((m) => m[1]);
  const paths = [
    ...covers,
    ...[...text.matchAll(MARKDOWN_IMAGE)].map((m) => m[1]),
  ];
  for (const path of paths) {
    if (!manifest[path]) fail(`content/${file}: ${path} is not in images/`);
  }
  for (const path of covers) {
    if (!COVER.test(path))
      fail(`content/${file}: name the cover \`cover.jpg\` or \`cover.png\``);
  }
}

const isManifestChanged =
  JSON.stringify(oldManifest) !== JSON.stringify(manifest);
if (isManifestChanged && isCheck) {
  fail(`${relative(ROOT, MANIFEST)} is out of date, run \`pnpm images:fix\``);
} else if (isManifestChanged) {
  writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`wrote ${relative(ROOT, MANIFEST)}`);
}

if (errors.length > 0) {
  console.error(
    `Image check failed:\n${errors.map((e) => `- ${e}`).join("\n")}`,
  );
  process.exit(1);
}
