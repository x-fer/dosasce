import { createClient } from "@supabase/supabase-js";

const url = process.env.NUXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;
const clientSecret = process.env.KONTESTIS_CLIENT_SECRET;

if (!url || !secretKey || !clientSecret) {
  console.error(
    "Missing NUXT_PUBLIC_SUPABASE_URL (.env), SUPABASE_SECRET_KEY or KONTESTIS_CLIENT_SECRET (.env.supabase)",
  );
  process.exit(1);
}

const supabase = createClient(url, secretKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const providers = supabase.auth.admin.customProviders;
const identifier = "custom:kontestis";

const config = {
  name: "Kontestis",
  client_id: "dosasce",
  client_secret: clientSecret,
  authorization_url: "https://kontestis.ac/oauth/authorize",
  token_url: "https://api.kontestis.ac/api/oauth/token",
  userinfo_url: "https://api.kontestis.ac/api/oauth/userinfo",
  scopes: [],
  pkce_enabled: false,
  attribute_mapping: { full_name: "name", avatar_url: "picture" },
  enabled: true,
};

const list = await providers.listProviders();
if (list.error) throw list.error;

const exists = list.data.providers.some((p) => p.identifier === identifier);
const res = exists
  ? await providers.updateProvider(identifier, config)
  : await providers.createProvider({
      provider_type: "oauth2",
      identifier,
      ...config,
    });

if (res.error) {
  console.error(res.error);
  process.exit(1);
}

const shown = { ...res.data, client_secret: undefined };
console.log(exists ? "Updated" : "Created", JSON.stringify(shown, null, 2));
