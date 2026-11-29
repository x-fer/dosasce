declare const BRAND: unique symbol;

/** Nominal type: `T` tagged with `B`, so ids from different systems can't be mixed up. */
export type Brand<T, B extends string> = T & { readonly [BRAND]: B };

export type KontestisId = Brand<string, "KontestisId">;
export type SupabaseUserId = Brand<string, "SupabaseUserId">;

/** Use only where an id enters the app (config, Supabase rows, auth session). */
export const toKontestisId = (id: string) => id as KontestisId;
export const toSupabaseUserId = (id: string) => id as SupabaseUserId;
