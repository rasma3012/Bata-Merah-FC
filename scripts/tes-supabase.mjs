// Pengecekan sekali pakai: apakah website bisa menghubungi Supabase?
// Jalankan: node --env-file=.env.local scripts/tes-supabase.mjs
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const kunci = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !kunci) {
  console.log("GAGAL: file .env.local belum berisi dua variabel Supabase.");
  process.exit(1);
}

try {
  const res = await fetch(`${url}/auth/v1/settings`, {
    headers: { apikey: kunci },
  });

  if (res.ok) {
    const info = await res.json();
    console.log("BERHASIL: website terhubung ke Supabase.");
    if (typeof info.disable_signup === "boolean") {
      console.log(
        "Pendaftaran akun oleh umum:",
        info.disable_signup ? "dimatikan (aman)" : "masih terbuka (kita matikan di Tahap 4)",
      );
    }
  } else if (res.status === 401 || res.status === 403) {
    console.log(`GAGAL: kunci ditolak (status ${res.status}). Cek NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.`);
    process.exit(1);
  } else {
    console.log(`GAGAL: Supabase menjawab status ${res.status}. Cek NEXT_PUBLIC_SUPABASE_URL.`);
    process.exit(1);
  }
} catch (error) {
  console.log(`GAGAL: tidak bisa menghubungi ${url}. Cek alamat dan koneksi internet. (${error.message})`);
  process.exit(1);
}