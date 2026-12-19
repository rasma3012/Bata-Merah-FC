import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { klub } from "@/data/klub";
import { supabasePublik } from "@/lib/supabase/publik";

export const metadata: Metadata = { title: "Susunan Pemain" };

export default function Pemain() {
  return (
    <Suspense fallback={<main className="container">Memuat pemain...</main>}>
      <KontenPemain />
    </Suspense>
  );
}

async function KontenPemain() {
  const supabase = supabasePublik();

  const { data, error } = await supabase
    .from("pemain")
    .select("*")
    .order("urutan")
    .order("nomor_punggung");

  return (
    <main className="container">
      <h1>Squad Team</h1>

      {error ? (
        <p>Gagal memuat data pemain.</p>
      ) : !data?.length ? (
        <p>Data pemain akan ditampilkan setelah ditambahkan admin.</p>
      ) : (
        <ul className="grid-kartu">
          {data.map((item) => (
            <li key={item.id} className="kartu-media">
              <div className="foto-kartu">
                <Image
                  src={item.foto || klub.logo}
                  alt={item.foto ? item.nama : "Logo Bata Merah FC"}
                  fill
                  sizes="(min-width: 900px) 300px, 50vw"
                  className={!item.foto ? "foto-logo" : ""}
                />
              </div>
              <div className="info-media">
                <h3>{item.nama}</h3>
                <p>No{item.nomor_punggung} · {item.posisi}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}