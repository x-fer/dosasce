import type { Session } from "@supabase/supabase-js";

import { type Category, isCategory } from "~/config/categories";
import { LEGAL_VERSION } from "~/config/legal";
import { currentYear } from "~/config/years";

const SAFE_NEXT_BASE = "https://x.invalid";

export function safeNext(value: unknown): string | undefined {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    // eslint-disable-next-line no-control-regex
    /[\u0000-\u001F\u007F\\]/.test(value)
  ) {
    return undefined;
  }

  const url = new URL(value, SAFE_NEXT_BASE);

  return url.origin === SAFE_NEXT_BASE && !url.pathname.startsWith("//")
    ? url.pathname + url.search + url.hash
    : undefined;
}

const MOCK_MODES = ["out", "no-category", "own"] as const;
const MOCK_KEY = "mock-auth";

export type MockAuth = (typeof MOCK_MODES)[number];

/** Category of the fake user in `?mock=own`. */
export const MOCK_CATEGORY: Category = "otvorena";

/** Dev only, see docs/SETUP.md. `?mock=out | no-category | own` fakes the auth state for this tab, `?mock=off` ends it. */
export function readMockAuth(): MockAuth | null {
  const param = new URLSearchParams(location.search).get("mock");

  if (param === "off") sessionStorage.removeItem(MOCK_KEY);
  else if (MOCK_MODES.some((m) => m === param)) {
    sessionStorage.setItem(MOCK_KEY, param!);
  } else if (param) {
    console.warn(
      `Unknown ?mock=${param}, use ${MOCK_MODES.join(" | ")} or off.`,
    );
  }

  const saved = sessionStorage.getItem(MOCK_KEY);

  return MOCK_MODES.find((m) => m === saved) ?? null;
}

/** Dev only. Applies a mock mode to the auth state; production builds drop it with every caller. */
export function setMock(
  mode: MockAuth,
  state: {
    session: Ref<Session | null>;
    isReady: Ref<boolean>;
    category: Ref<Category | null | undefined>;
    mock: Ref<MockAuth | null>;
  },
) {
  sessionStorage.setItem(MOCK_KEY, mode);
  state.mock.value = mode;
  state.session.value =
    mode === "out"
      ? null
      : {
          access_token: "",
          refresh_token: "",
          expires_in: 0,
          token_type: "bearer",
          user: {
            id: "mock",
            aud: "",
            created_at: "",
            app_metadata: {},
            user_metadata: { full_name: "Mock Korisnik" },
          },
        };
  state.category.value =
    mode === "out" ? undefined : mode === "own" ? MOCK_CATEGORY : null;
  state.isReady.value = true;
}

let latestCategoryRequest = 0;
// Each signInWithOAuth call overwrites the PKCE verifier, so repeat clicks before the redirect break the exchange.
let isSigningIn = false;

if (import.meta.client) {
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) isSigningIn = false;
  });
}

export function useAuth() {
  const { $supabase } = useNuxtApp();
  const session = useState<Session | null>("auth-session", () => null);
  const isReady = useState("auth-ready", () => false);
  /** `undefined` while unknown or logged out, `null` when not chosen for the current year. */
  const category = useState<Category | null | undefined>(
    "auth-category",
    () => undefined,
  );

  // Plain ref in production, so no mock key ends up in the page payload.
  const mock = import.meta.dev
    ? useState<MockAuth | null>("auth-mock", () => null)
    : ref<MockAuth | null>(null);
  const state = { session, isReady, category, mock };

  const user = computed(() => session.value?.user ?? null);
  const userId = computed(() =>
    user.value ? toSupabaseUserId(user.value.id) : null,
  );
  const displayName = computed(() => {
    const meta: Record<string, unknown> = user.value?.user_metadata ?? {};
    const name = [meta.full_name, meta.name].find(
      (n): n is string =>
        typeof n === "string" && n.trim() !== "" && !n.includes("@"),
    );

    return name?.trim() ?? null;
  });

  async function refreshCategory() {
    if (import.meta.dev && mock.value) return category.value;

    const request = ++latestCategoryRequest;
    const supabase = await $supabase();
    const {
      data: { session: current },
    } = await supabase.auth.getSession();

    if (!current) return (category.value = undefined);

    const res = await supabase
      .from("profiles")
      .select("category")
      .eq("year", currentYear.year)
      .maybeSingle();

    if (request !== latestCategoryRequest) return category.value;

    if (res.error) throw res.error;

    return (category.value = isCategory(res.data?.category)
      ? res.data.category
      : null);
  }

  async function signIn(next = location.pathname + location.search) {
    if (import.meta.dev && mock.value) return setMock("no-category", state);
    if (isSigningIn) return;
    isSigningIn = true;

    try {
      const target = safeNext(next);
      const redirectTo = `${location.origin}/auth/callback?next=${encodeURIComponent(target && !target.startsWith("/auth/") ? target : "/")}`;
      const { error } = await (
        await $supabase()
      ).auth.signInWithOAuth({
        provider: "custom:kontestis",
        options: { redirectTo },
      });

      if (error) throw error;
    } catch (error) {
      isSigningIn = false;
      throw error;
    }
  }

  async function signOut() {
    if (import.meta.dev && mock.value) return setMock("out", state);

    const { error } = await (await $supabase()).auth.signOut();

    if (error) throw error;
  }

  /** Resolves to `false` if a category was already chosen for this year. */
  async function setCategory(value: Category) {
    if (import.meta.dev && mock.value) {
      category.value = value;
      return true;
    }

    const { error } = await (await $supabase()).from("profiles").insert({
      year: currentYear.year,
      category: value,
      terms_version: LEGAL_VERSION,
    });

    if (error && error.code !== "23505") throw error;

    await refreshCategory();

    return !error;
  }

  return {
    session,
    isReady,
    user,
    userId,
    displayName,
    category,
    mock,
    refreshCategory,
    signIn,
    signOut,
    setCategory,
  };
}
