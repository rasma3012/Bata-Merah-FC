import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import Hero from "@/components/Hero";
import JadwalCuplikan from "@/components/JadwalCuplikan";
import KartuBerita from "@/components/KartuBerita";
import type { Berita } from "@/data/berita";
import { supabasePublik } from "@/lib/supabase/publik";

type BeritaRow = Berita & { id: number };
type SliderRow = {
  id: number;
  foto: string;
  alt: string;
  posisi: string;
  urutan: number;
};
type JadwalRow = {
  id: number;
  tanggal: string;
  jam: string;
  jam_selesai: string | null;
  lawan: string;
  lokasi: string;
  jenis: string;
  foto: string | null;
};

export default function Beranda() {
  return (
    <Suspense fallback={<main className="container">Memuat Beranda...</main>}>
      <KontenBeranda />
    </Suspense>
  );
}

async function KontenBeranda() {
  const supabase = supabasePublik();

  // Tunggu request pengguna sebelum membaca waktu sekarang
  await connection();

  const hariIni = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  const [jadwalResult, beritaResult, sliderResult] = await Promise.all([
    supabase
      .from("jadwal")
      .select("id,tanggal,jam,jam_selesai,lawan,lokasi,jenis,foto")
      .gte("tanggal", hariIni)
      .order("tanggal")
      .order("jam")
      .limit(3),

    supabase
      .from("berita")
      .select("id,tanggal,judul,ringkasan,foto")
      .order("tanggal", { ascending: false })
      .limit(3),

    supabase.from("slider").select("id,foto,alt,posisi,urutan").order("urutan"),
  ]);

  const jadwal = (jadwalResult.data ?? []) as JadwalRow[];
  const berita = (beritaResult.data ?? []) as BeritaRow[];
  const slider = (sliderResult.data ?? []) as SliderRow[];

  return (
    <main>
      <Hero slides={slider} />
      <JadwalCuplikan daftar={jadwal} />

      <section className="container" aria-labelledby="judul-berita">
        <h2 id="judul-berita">Berita Terbaru</h2>

        {berita.length === 0 ? (
          <p>Belum ada berita.</p>
        ) : (
          <ul className="grid-kartu">
            {berita.map((item) => (
              <li key={item.id}>
                <KartuBerita berita={item} />
              </li>
            ))}
          </ul>
        )}

        <Link href="/media" className="tautan-lanjut">
          Lihat semua di Media
        </Link>
      </section>
    </main>
  );
}
