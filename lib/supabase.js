import { createClient } from "@supabase/supabase-js";

let client = null;

// Server-side Supabase client using the service_role key.
// This file must ONLY ever be imported from server code
// (pages without "use client", and app/api routes) - never from components
// marked "use client".
export function getSupabase() {
  if (!client) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      throw new Error(
        "Supabase is not configured. Fill SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local (see README step 2)."
      );
    }
    client = createClient(url, key, { auth: { persistSession: false } });
  }
  return client;
}
