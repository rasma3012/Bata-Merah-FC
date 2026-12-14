import Link from "next/link";
import Hero from "@/components/Hero";
import JadwalCuplikan from "@/components/JadwalCuplikan";
import KartuBerita from "@/components/KartuBerita";
import { beritaTerbaru } from "@/data/berita";

export default function Beranda() {
  const daftarBerita = beritaTerbaru(3);

  return (
    <main>
      <Hero />
      <JadwalCuplikan />

      <section className="container" aria-labelledby="judul-berita">
        <h2 id="judul-berita">Berita Terbaru</h2>
        {daftarBerita.length === 0 ? (
          <p>Belum ada berita.</p>
        ) : (
          <ul className="grid-kartu">
            {daftarBerita.map((item) => (
              <li key={`${item.tanggal}-${item.judul}`}>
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