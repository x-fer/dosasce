import type { Session } from "@supabase/supabase-js";
import { currentYear, type Category } from "~/config/years";

export function safeNext(value: unknown): string | undefined {
  return typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.startsWith("/\\")
    ? value
    : undefined;
}

export function useAuth() {
  const { $supabase: supabase } = useNuxtApp();
  const session = useState<Session | null>("auth-session", () => null);
  const ready = useState("auth-ready", () => false);
  /** `undefined` while unknown or logged out, `null` when not chosen for the current year. */
  const category = useState<Category | null | undefined>(
    "auth-category",
    () => undefined,
  );

  const user = computed(() => session.value?.user ?? null);
  const displayName = computed(() => {
    const meta = user.value?.user_metadata;
    const name = [meta?.full_name, meta?.name].find(
      (n) => typeof n === "string" && n.trim() && !n.includes("@"),
    );
    return (name as string | undefined)?.trim() ?? null;
  });

  async function refreshCategory() {
    const {
      data: { session: current },
    } = await supabase.auth.getSession();
    if (!current) return (category.value = undefined);
    const { data, error } = await supabase.rpc("my_category", {
      p_year: currentYear.year,
    });
    if (error) throw error;
    return (category.value = (data as Category | null) ?? null);
  }

  async function signIn(next = location.pathname + location.search) {
    const redirectTo = `${location.origin}/auth/callback?next=${encodeURIComponent(safeNext(next) ?? "/")}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "custom:kontestis",
      options: { redirectTo },
    });
    if (error) throw error;
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  /** Resolves to `false` if a category was already chosen for this year. */
  async function setCategory(value: Category) {
    const { error } = await supabase
      .from("profiles")
      .insert({ year: currentYear.year, category: value });
    if (error && error.code !== "23505") throw error;
    await refreshCategory();
    return !error;
  }

  return {
    session,
    ready,
    user,
    displayName,
    category,
    refreshCategory,
    signIn,
    signOut,
    setCategory,
  };
}
