import type { Session } from "@supabase/supabase-js";

export default defineNuxtPlugin((nuxtApp) => {
  const { supabaseUrl, supabaseKey } = useRuntimeConfig().public;
  const session = useState<Session | null>("auth-session", () => null);
  const isReady = useState("auth-ready", () => false);

  // Dynamic import keeps supabase-js out of the entry chunk, off the first-paint critical path.
  const supabase = import("@supabase/supabase-js").then(({ createClient }) => {
    const client = createClient(supabaseUrl, supabaseKey, {
      auth: {
        flowType: "pkce",
        detectSessionInUrl: true,
        persistSession: true,
        autoRefreshToken: true,
      },
    });

    client.auth.onAuthStateChange((_event, next) => {
      const hasUserChanged = next?.user.id !== session.value?.user.id;

      session.value = next;
      isReady.value = true;

      if (!hasUserChanged) return;

      nuxtApp
        .runWithContext(() => {
          const auth = useAuth();

          auth.category.value = undefined;

          return auth.refreshCategory();
        })
        .catch(() => {});
    });

    return client;
  });

  return { provide: { supabase } };
});
