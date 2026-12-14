"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, type CSSProperties } from "react";
import foto1 from "@/public/images/foto-tim-1.jpg";
import foto2 from "@/public/images/foto-tim-2.jpg";
import foto3 from "@/public/images/foto-tim-3.jpg";
import { klub } from "@/data/klub";
import styles from "./Hero.module.css";

// Daftar foto slider. "posisi" mengatur bagian foto yang dipertahankan
// di layar lebar: angka kedua 0% = bagian atas, 100% = bagian bawah.
const daftarFoto = [
  {
    src: foto1,
    alt: "Foto bersama tim Bata Merah FC di lapangan",
    posisi: "50% 30%",
  },
  {
    src: foto2,
    alt: "Tim Bata Merah FC berfoto bersama piala",
    posisi: "50% 45%",
  },
  {
    src: foto3,
    alt: "Tim Bata Merah FC dengan piala dan bendera klub",
    posisi: "50% 55%",
  },
];

const JEDA = 5000; // 5 detik

function kurangiGerak() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function Hero() {
  const relRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | undefined>(undefined);

  // Bentuk foto (lebar dibagi tinggi), dipakai CSS untuk mengatur bingkai.
  const bingkai = {
    "--rasio": foto1.width / foto1.height,
  } as CSSProperties;

  // arah: 1 = foto berikutnya, -1 = foto sebelumnya
  const geser = useCallback((arah: number) => {
    const rel = relRef.current;
    if (!rel) return;
    const sekarang = Math.round(rel.scrollLeft / rel.clientWidth);
    const tujuan = (sekarang + arah + daftarFoto.length) % daftarFoto.length;
    rel.scrollTo({
      left: tujuan * rel.clientWidth,
      behavior: kurangiGerak() ? "auto" : "smooth",
    });
  }, []);

  const berhentiTimer = useCallback(() => {
    window.clearTimeout(timerRef.current);
  }, []);

  // Hitung ulang 5 detik setiap kali foto bergeser
  const mulaiTimer = useCallback(() => {
    berhentiTimer();
    if (kurangiGerak()) return;
    timerRef.current = window.setTimeout(() => geser(1), JEDA);
  }, [geser, berhentiTimer]);

  useEffect(() => {
    mulaiTimer();
    return berhentiTimer;
  }, [mulaiTimer, berhentiTimer]);

  return (
    <section className={styles.hero} aria-labelledby="judul-hero">
      <div className={styles.bingkai} style={bingkai}>
        <div
          ref={relRef}
          className={styles.rel}
          onScroll={mulaiTimer}
          onTouchStart={berhentiTimer}
          onTouchEnd={mulaiTimer}
          onTouchCancel={mulaiTimer}
        >
          {daftarFoto.map((foto, i) => (
            <div key={foto.alt} className={styles.slide}>
              <Image
                src={foto.src}
                alt={foto.alt}
                sizes="100vw"
                fill
                preload={i === 0}
                loading={i === 0 ? undefined : "eager"}
                className={styles.foto}
                style={{ objectPosition: foto.posisi }}
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          className={`${styles.panah} ${styles.kiri}`}
          aria-label="Foto sebelumnya"
          onClick={() => geser(-1)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <button
          type="button"
          className={`${styles.panah} ${styles.kanan}`}
          aria-label="Foto berikutnya"
          onClick={() => geser(1)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>

        <div className={styles.teks}>
          <h1 id="judul-hero" className={styles.nama}>
            {klub.nama}
          </h1>
          <p className={styles.keterangan}>Tim futsal dan mini soccer</p>
        </div>
      </div>
    </section>
  );
}