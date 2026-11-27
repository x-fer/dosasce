import { createClient, type Session } from "@supabase/supabase-js";

export default defineNuxtPlugin((nuxtApp) => {
  const { supabaseUrl, supabaseKey } = useRuntimeConfig().public;
  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
      flowType: "pkce",
      detectSessionInUrl: true,
      persistSession: true,
      autoRefreshToken: true,
    },
  });

  const session = useState<Session | null>("auth-session", () => null);
  const ready = useState("auth-ready", () => false);

  supabase.auth.onAuthStateChange((_event, next) => {
    const userChanged = next?.user.id !== session.value?.user.id;
    session.value = next;
    ready.value = true;
    if (!userChanged) return;
    nuxtApp
      .runWithContext(() => {
        const auth = useAuth();
        auth.category.value = undefined;
        return auth.refreshCategory();
      })
      .catch(() => {});
  });

  return { provide: { supabase } };
});
