import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
const env = fs.readFileSync(".env.local","utf8");
const url = env.match(/NEXT_PUBLIC_SUPABASE_URL=(.+)/)[1].trim();
const key = env.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.+)/)[1].trim();
const c = createClient(url, key, { auth: { persistSession: false } });
const apps = await c.from("apps").select("id", { count: "exact", head: true });
const settings = await c.from("settings").select("user_id").limit(1);
const buckets = await c.storage.listBuckets();
console.log(JSON.stringify({
  apps: { error: apps.error?.message ?? null, count: apps.count },
  settings: { error: settings.error?.message ?? null },
  buckets: buckets.error ? buckets.error.message : buckets.data.map(b => b.name),
}, null, 1));
