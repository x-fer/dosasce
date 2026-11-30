// Strips (`clean`) or reports (`audit`) identifying metadata in `public/` and `images/` with ExifTool (from npm: the Perl script, or the .exe on Windows).
// Only metadata is removed: pixels are compared before and after, and PNG gAMA/sRGB and JPEG Adobe APP14 stay.
// Sources in `images/` keep a non-sRGB ICC profile and the EXIF orientation, which `pnpm images:fix` applies to the variants.
// `public/` is served as is, so there those are reported, never stripped. ICO is audited only. SVG is cleaned with regexes.
// `public/fonts` is skipped: the fonts carry the copyright notice the OFL requires. Exits 1 on anything left over.
// Usage: node scripts/metadata.mjs clean|audit
import { spawnSync } from "node:child_process";
import {
  existsSync,
  readdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { join, relative, sep } from "node:path";
import sharp from "sharp";

const ROOT = join(import.meta.dirname, "..");
const SOURCE_DIR = join(ROOT, "images");
const DIRS = [join(ROOT, "public"), SOURCE_DIR];
const SKIP = join(ROOT, "public/fonts");
const EXTENSIONS = /\.(avif|ico|jpe?g|png|svg|webp)$/i;
const REEXPORT = "re-export it without metadata";

/** ExifTool `-G1` tags that only describe how to decode the image. */
const STRUCTURAL = new RegExp(
  [
    String.raw`^(System|Composite|PNG-pHYs|PNG-cICP):`,
    String.raw`^ExifTool:ExifToolVersion$`,
    String.raw`^File:(FileType|FileTypeExtension|MIMEType|ImageWidth|ImageHeight|ImageLength|BitsPerSample|BitsPerPixel|ColorComponents|ColorPlanes|EncodingProcess|YCbCrSubSampling|ImageCount|NumColors)$`,
    String.raw`^JFIF:(JFIFVersion|ResolutionUnit|XResolution|YResolution)$`,
    String.raw`^Adobe:(DCTEncodeVersion|APP14Flags0|APP14Flags1|ColorTransform)$`,
    String.raw`^PNG:(ImageWidth|ImageHeight|BitDepth|ColorType|Compression|Filter|Interlace|Palette|Transparency|Gamma|SRGBRendering|SignificantBits|BackgroundColor|WhitePoint[XY]|Red[XY]|Green[XY]|Blue[XY]|AnimationFrames|AnimationPlays)$`,
    String.raw`^RIFF:(WebP_Flags|VP8Version|ImageWidth|ImageHeight|HorizontalScale|VerticalScale|AlphaIsUsed|BackgroundColor|AnimationLoopCount)$`,
    String.raw`^QuickTime:(MajorBrand|MinorVersion|CompatibleBrands|HandlerType|AV1ConfigurationVersion|SeqProfile|SeqLevelIdx0|SeqTier0|HighBitDepth|TwelveBit|InitialDelaySamples|ChromaFormat|ChromaSamplePosition|ColorProfiles|ColorPrimaries|TransferCharacteristics|MatrixCoefficients|VideoFullRangeFlag|ImageSpatialExtent|ImagePixelDepth|AuxiliaryImageType|MediaDataSize|MediaDataOffset|MediaData)$`,
    String.raw`^Meta:PrimaryItemReference$`,
    String.raw`^SVG:(ImageWidth|ImageHeight|ViewBox|Xmlns|SVGVersion)$`,
  ].join("|"),
);
const ICC = /^ICC[-_]|^PNG:ProfileName$/;
const SRGB = new Set([
  "sRGB",
  "sRGB IEC61966-2.1",
  "sRGB IEC61966-2-1 black scaled",
  "sRGB built-in",
  "sRGB2014",
  "GIMP built-in sRGB",
]);
const ORIENTATION =
  /^(IFD0:(Orientation|YCbCrPositioning)|File:ExifByteOrder)$/;
const PNG_RENDERING = ["-PNG:Gamma#", "-PNG:SRGBRendering#"];
/** PNG chunks that only describe how to decode the image, plus the metadata ones ExifTool tags and strips. */
const PNG_CHUNKS = new Set(
  "IHDR PLTE IDAT IEND tRNS gAMA cHRM sRGB iCCP cICP mDCV cLLI sBIT bKGD pHYs acTL fcTL fdAT tEXt zTXt iTXt eXIf tIME".split(
    " ",
  ),
);
const JPEG_APPS = new Set(["0", "1", "2", "14"]);

const SVG_NS =
  "sodipodi|inkscape|dc|cc|rdf|aux|exif|tiff|photoshop|pdf|x|i|graph";
const ATTR = String.raw`=(?:"[^"]*"|'[^']*')`;
const SVG_LEAKY = new RegExp(
  String.raw`<(metadata|title|desc)\b|<(${SVG_NS}):[A-Za-z]|\s(${SVG_NS}):[A-Za-z][\w-]*=|xmlns:(${SVG_NS})=|\sdata-[\w-]+=|<!--`,
  "g",
);
const SVG_STRIP = [
  /<!--.*?-->/gs,
  ...["metadata", "title", "desc"].flatMap((tag) => [
    new RegExp(String.raw`<${tag}\b[^>]*/>`, "gs"),
    new RegExp(String.raw`<${tag}\b[^>]*>.*?</${tag}>`, "gs"),
  ]),
  new RegExp(String.raw`<(${SVG_NS}):[A-Za-z][\w-]*\b[^>]*/>`, "gs"),
  new RegExp(String.raw`<((${SVG_NS}):[A-Za-z][\w-]*)\b[^>]*>.*?</\1>`, "gs"),
  new RegExp(String.raw`\sxmlns:(${SVG_NS})${ATTR}`, "g"),
  new RegExp(String.raw`\s(${SVG_NS}):[A-Za-z][\w-]*${ATTR}`, "g"),
  new RegExp(String.raw`\sdata-[\w-]+${ATTR}`, "g"),
];

const exit = (message) => {
  console.error(message);
  process.exit(1);
};

const exiftool = (args) => {
  const isWindows = process.platform === "win32";
  let command;
  try {
    const path = createRequire(import.meta.url)(
      isWindows ? "exiftool-vendored.exe" : "exiftool-vendored.pl",
    );
    command = isWindows ? [path] : ["perl", path];
  } catch {
    exit("ExifTool not found: run `pnpm install`");
  }
  const { status, stdout, stderr, error } = spawnSync(
    command[0],
    [
      ...command.slice(1),
      ...["-@", "-", "-common_args", "-charset", "filename=utf8"],
    ],
    { input: args.join("\n"), encoding: "utf8", maxBuffer: 1 << 28 },
  );
  if (error?.code === "ENOENT" && !isWindows)
    exit("perl is required for ExifTool");
  if (error) throw error;
  return { status, stdout, stderr: stderr.trim() };
};

const isSource = (file) => file.startsWith(`${SOURCE_DIR}${sep}`);

/** Per file: `leaks` to strip, `blockers` it can't strip without changing the look (each with its fix), and what a source `keep`s. */
const inspect = (files) => {
  const result = new Map(
    files.map((file) => [
      file,
      { leaks: new Set(), blockers: new Map(), keep: [] },
    ]),
  );
  const named = files.filter((f) => !/\p{Cc}/u.test(f));
  for (const file of files.filter((f) => !named.includes(f)))
    result.get(file).blockers.set("control character in the name", "rename it");
  const raster = named.filter((f) => !/\.svg$/i.test(f));
  const scanned = raster.filter((f) => /\.(jpe?g|png)$/i.test(f));
  const tags =
    raster.length > 0
      ? JSON.parse(exiftool(["-j", "-a", "-u", "-G1", "-n", ...raster]).stdout)
      : [];
  const verbose =
    scanned.length > 0 ? exiftool(["-v3", "-validate", ...scanned]).stdout : "";
  const sections =
    scanned.length === 1
      ? [`${scanned[0]}\n${verbose}`]
      : verbose.split(/^======== /m).slice(1);

  for (const { SourceFile, ...found } of tags) {
    const file = join(SourceFile);
    const { leaks, blockers, keep } = result.get(file);
    const hasIcc = Object.keys(found).some((key) => ICC.test(key));
    const isSrgb = SRGB.has(found["ICC_Profile:ProfileDescription"]);
    const orientation = found["IFD0:Orientation"] ?? 1;
    const upright = "convert it to upright sRGB, or move it to `images/`";
    if (found["ExifTool:Error"])
      blockers.set(found["ExifTool:Error"], REEXPORT);
    if (hasIcc && !isSrgb) {
      if (isSource(file)) keep.push("--ICC_Profile:all");
      else blockers.set("non-sRGB ICC profile", upright);
    }
    if (orientation > 1) {
      if (isSource(file)) keep.push("-IFD0:Orientation#");
      else blockers.set(`EXIF orientation ${orientation}`, upright);
    }
    if (/\.webp$/i.test(file)) {
      const data = readFileSync(file);
      if (data.length < 12 || data.readUInt32LE(4) + 8 !== data.length)
        blockers.set("data after the end of the image", REEXPORT);
    }
    for (const key of Object.keys(found)) {
      if (STRUCTURAL.test(key) || key === "ExifTool:Error") continue;
      if (/^RIFF:Unknown_/.test(key)) blockers.set(key, REEXPORT);
      else if (ICC.test(key)) {
        if (isSrgb) leaks.add("sRGB ICC profile");
      } else if (!(ORIENTATION.test(key) && orientation > 1)) {
        leaks.add(key === "ExifTool:Warning" ? found[key] : key);
      }
    }
  }
  for (const section of sections) {
    const [file, ...lines] = section.split("\n");
    const { leaks, blockers } = result.get(join(file));
    const scan = lines.findIndex((l) => l.startsWith("JPEG SOS"));
    for (const line of lines.slice(0, scan)) {
      const n = /^JPEG APP(\d+)\b/.exec(line)?.[1];
      if (n && !JPEG_APPS.has(n)) leaks.add(`APP${n} segment`);
    }
    for (const [, chunk] of section.matchAll(/^PNG (\w{4}) /gm))
      if (!PNG_CHUNKS.has(chunk)) blockers.set(`PNG ${chunk} chunk`, REEXPORT);
    if (lines.slice(scan).some((l) => /^JPEG (COM|APP\d+)\b/.test(l)))
      leaks.add("COM/APPn between scans");
    if (lines.some((l) => /trailer \(\d+ bytes/i.test(l)))
      leaks.add("data after the end of the image");
  }
  for (const file of named.filter((f) => /\.svg$/i.test(f))) {
    const text = readFileSync(file, "utf8");
    for (const m of text.matchAll(SVG_LEAKY))
      result.get(file).leaks.add(m[0].trim());
  }
  return result;
};

const pixels = async (file) => {
  try {
    return await sharp(file, { ignoreIcc: true }).raw().toBuffer();
  } catch (error) {
    return `unreadable (${error.message.split("\n")[0]})`;
  }
};

const hint = (file, blockers, isCleaned) =>
  blockers.size > 0
    ? [...new Set(blockers.values())].join(", or ")
    : !isCleaned && !/\.ico$/i.test(file)
      ? "run `pnpm metadata:fix`"
      : /\.avif$/i.test(file)
        ? "regenerate it with `pnpm images:fix`"
        : REEXPORT;

const report = (results, isCleaned) =>
  new Map(
    [...results]
      .filter(([, r]) => r.leaks.size + r.blockers.size > 0)
      .map(([file, { leaks, blockers }]) => [
        file,
        `${[...leaks, ...blockers.keys()].join(", ")}; ${hint(file, blockers, isCleaned)}`,
      ]),
  );

/** Strips what it can without touching pixels; returns what is left, by file. */
export const clean = async (files) => {
  const errors = new Map();
  const writes = new Map();
  for (const [file, { leaks, blockers, keep }] of inspect(files)) {
    if (leaks.size === 0 || blockers.size > 0 || /\.ico$/i.test(file)) continue;
    if (/\.svg$/i.test(file)) {
      let text = readFileSync(file, "utf8");
      for (const pattern of SVG_STRIP) text = text.replaceAll(pattern, "");
      writeFileSync(file, text);
      console.log(`stripped ${relative(ROOT, file)}`);
      continue;
    }
    const before = await pixels(file);
    if (typeof before === "string") errors.set(file, before);
    else {
      const args = ["-all=", ...keep.filter((a) => a.startsWith("--"))];
      args.push("-tagsFromFile", "@", ...PNG_RENDERING);
      args.push(...keep.filter((a) => !a.startsWith("--")));
      writes.set(file, { original: readFileSync(file), before, args });
    }
  }

  const groups = Map.groupBy(writes.keys(), (f) =>
    writes.get(f).args.join("\n"),
  );
  const args = [...groups].flatMap(([group, list]) => [
    "-overwrite_original",
    "-q",
    group,
    ...list,
    "-execute",
  ]);
  if (args.length > 0) {
    const { status, stderr } = exiftool(args);
    if (status !== 0) console.error(stderr);
  }
  for (const [file, { original, before }] of writes) {
    const after = await pixels(file);
    if (typeof after === "string" || !before.equals(after)) {
      writeFileSync(file, original);
      errors.set(file, "stripping changed its pixels, left it as it was");
    } else if (!original.equals(readFileSync(file))) {
      console.log(`stripped ${relative(ROOT, file)}`);
    }
  }

  for (const [file, reason] of report(inspect(files), true))
    if (!errors.has(file)) errors.set(file, reason);
  return errors;
};

const main = async () => {
  const mode = process.argv[2];
  if (mode !== "clean" && mode !== "audit") {
    console.error("Usage: node scripts/metadata.mjs clean|audit");
    process.exit(1);
  }
  const entries = DIRS.filter((dir) => existsSync(dir)).flatMap((dir) =>
    readdirSync(dir, { recursive: true, withFileTypes: true }),
  );
  const files = entries
    .filter((e) => e.isFile() && EXTENSIONS.test(e.name))
    .map((e) => join(e.parentPath, e.name))
    .filter((file) => !file.startsWith(`${SKIP}${sep}`))
    .toSorted();

  const failures =
    mode === "clean" ? await clean(files) : report(inspect(files), false);
  for (const e of entries.filter((e) => e.name.endsWith("_original")))
    failures.set(join(e.parentPath, e.name), "ExifTool backup; delete it");
  for (const [file, reason] of failures)
    console.error(`FAIL  ${relative(ROOT, file)}: ${reason}`);
  console.log(
    `${mode === "clean" ? "Checked" : "Audited"} ${files.length} image(s).`,
  );
  if (failures.size > 0) {
    console.error(
      `Metadata ${mode} failed: ${failures.size} image(s) left with metadata.`,
    );
    process.exit(1);
  }
};

if (realpathSync(process.argv[1]) === import.meta.filename) await main();
