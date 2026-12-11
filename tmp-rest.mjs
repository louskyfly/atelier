import fs from "node:fs";
const env = fs.readFileSync(".env.local","utf8");
const url = env.match(/NEXT_PUBLIC_SUPABASE_URL=(.+)/)[1].trim();
const key = env.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.+)/)[1].trim();
for (const path of ["/rest/v1/apps?select=id&limit=1", "/rest/v1/settings?select=user_id&limit=1", "/rest/v1/prompts?select=id&limit=1"]) {
  const r = await fetch(url + path, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  console.log(path, r.status, (await r.text()).slice(0, 200));
}
