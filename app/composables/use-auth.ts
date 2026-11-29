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
    const { error } = await (await $supabase()).auth.signOut();

    if (error) throw error;
  }

  /** Resolves to `false` if a category was already chosen for this year. */
  async function setCategory(value: Category) {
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
    refreshCategory,
    signIn,
    signOut,
    setCategory,
  };
}
