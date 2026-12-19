import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const kunci = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !kunci) {
  throw new Error(
    "Isi dulu NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY di file .env.local, lalu jalankan ulang npm run dev.",
  );
}

export function supabasePublik() {
  return createClient(url!, kunci!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}