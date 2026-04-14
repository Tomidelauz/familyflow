import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://fjqsqrzfnrnpsomlkwem.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_KvPS1W8aNXIID8Hm0dnT3Q_pWnGf222";

if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
  console.warn("⚠️ NEXT_PUBLIC_SUPABASE_URL is missing. Using fallback URL.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});
