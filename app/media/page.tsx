import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import KartuBerita from "@/components/KartuBerita";
import { supabasePublik } from "@/lib/supabase/publik";

export const metadata: Metadata = { title: "Media" };

export default function Media() {
  return (
    <Suspense fallback={<main className="container">Memuat media...</main>}>
      <KontenMedia />
    </Suspense>
  );
}

async function KontenMedia() {
  const supabase = supabasePublik();

  const [beritaResult, mediaResult] = await Promise.all([
    supabase.from("berita").select("*").order("tanggal", { ascending: false }),
    supabase.from("media").select("*").order("urutan"),
  ]);

  const berita = beritaResult.data ?? [];
  const media = mediaResult.data ?? [];

  return (
    <main className="container">
      <h1>Media Klub</h1>

      <div className="grid-kartu">
        {media.map((item) => {
          const videoId = item.youtube_url
            ? new URL(item.youtube_url).searchParams.get("v")
            : null;

          return (
            <article key={item.id} className="kartu-media">
              {item.foto && (
                <div className="foto-kartu">
                  <Image
                    src={item.foto}
                    alt={item.judul}
                    fill
                    sizes="(min-width: 900px) 400px, 100vw"
                  />
                </div>
              )}

              {videoId && (
                <div className="video-media">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${videoId}`}
                    title={item.judul}
                    allowFullScreen
                  />
                </div>
              )}

              <div className="info-media">
                <h3>{item.judul}</h3>
                <p>{item.deskripsi}</p>
              </div>
            </article>
          );
        })}
      </div>

      <h2 style={{ marginTop: "2rem" }}>Berita Terbaru</h2>

      <ul className="grid-kartu">
        {berita.map((item) => (
          <li key={item.id}>
            <KartuBerita berita={item} />
          </li>
        ))}
      </ul>
    </main>
  );
}