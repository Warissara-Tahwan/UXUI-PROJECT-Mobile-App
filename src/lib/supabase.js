
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("ไม่พบค่า Supabase URL หรือ API Key ใน .env.local");
}

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);

// Keep signup and recovery sessions out of the main app until the user signs in again.
export function temporaryClient(purpose) {
  return createClient(supabaseUrl, supabaseKey, {
    auth: { storageKey: "lalah-" + purpose, persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
