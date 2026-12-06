import type { Session, SupabaseClient } from "@supabase/supabase-js";

export default defineNuxtPlugin((nuxtApp) => {
  const { supabaseUrl, supabaseKey } = useRuntimeConfig().public;
  const session = useState<Session | null>("auth-session", () => null);
  const isReady = useState("auth-ready", () => false);

  const mockAuth = import.meta.dev ? readMockAuth() : null;

  // After hydration, so the prerendered signed-out HTML still matches.
  if (import.meta.dev && mockAuth) {
    onNuxtReady(() =>
      nuxtApp.runWithContext(() => setMock(mockAuth, useAuth())),
    );
  }

  let client: Promise<SupabaseClient> | undefined;

  // Dynamic import keeps supabase-js out of the entry chunk, off the first-paint critical path.
  // A failed load is not cached, so the next call (click, leaderboard poll) retries it.
  const supabase = () =>
    (client ??= import("@supabase/supabase-js")
      .then(({ createClient }) => {
        const instance = createClient(supabaseUrl, supabaseKey, {
          // Mock: in-memory session, so a real stored login never reaches queries.
          auth: {
            flowType: "pkce",
            detectSessionInUrl: !mockAuth,
            persistSession: !mockAuth,
            autoRefreshToken: !mockAuth,
          },
        });

        instance.auth.onAuthStateChange((_event, next) => {
          if (mockAuth) return;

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

        return instance;
      })
      .catch((error: unknown) => {
        client = undefined;
        // Show the signed-out UI instead of waiting forever; callers surface the error.
        isReady.value = true;
        throw error;
      }));

  supabase().catch(() => {});

  return { provide: { supabase } };
});
