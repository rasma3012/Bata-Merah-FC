"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";
import { klub } from "@/data/klub";
import styles from "./Hero.module.css";

type FotoSlider = {
  id: number | string;
  foto: string;
  alt: string;
  posisi?: string | null;
};

const fotoDefault: FotoSlider[] = [
  {
    id: "default-1",
    foto: "/images/foto-tim-1.jpg",
    alt: "Foto tim Bata Merah FC",
    posisi: "50% 30%",
  },
  {
    id: "default-2",
    foto: "/images/foto-tim-2.jpg",
    alt: "Bata Merah FC bersama piala",
    posisi: "50% 45%",
  },
  {
    id: "default-3",
    foto: "/images/foto-tim-3.jpg",
    alt: "Tim Bata Merah FC",
    posisi: "50% 55%",
  },
];

export default function Hero({ slides }: { slides: FotoSlider[] }) {
  const daftarFoto = slides.length ? slides : fotoDefault;

  const relRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const snapRef = useRef<number | undefined>(undefined);

  // Safari/WebKit: scrollTo lewat kode sering dibatalkan oleh scroll-snap.
  // Snap dimatikan sementara selama pergeseran, lalu dinyalakan lagi
  // setelah geseran berhenti.
  const pulihkanSnap = useCallback(() => {
    window.clearTimeout(snapRef.current);
    snapRef.current = window.setTimeout(() => {
      if (relRef.current) relRef.current.style.scrollSnapType = "";
    }, 400);
  }, []);

  const geser = useCallback(
    (arah: number) => {
      const rel = relRef.current;
      if (!rel) return;

      const sekarang = Math.round(rel.scrollLeft / rel.clientWidth);
      const tujuan = (sekarang + arah + daftarFoto.length) % daftarFoto.length;

      rel.style.scrollSnapType = "none";
      pulihkanSnap();

      rel.scrollTo({
        left: tujuan * rel.clientWidth,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    },
    [daftarFoto.length, pulihkanSnap]
  );

  const berhentiTimer = useCallback(() => {
    window.clearTimeout(timerRef.current);
  }, []);

  const mulaiTimer = useCallback(() => {
    berhentiTimer();

    if (daftarFoto.length < 2) {
      return;
    }

    timerRef.current = window.setTimeout(() => geser(1), 5000);
  }, [daftarFoto.length, geser, berhentiTimer]);

  useEffect(() => {
    mulaiTimer();
    return berhentiTimer;
  }, [mulaiTimer, berhentiTimer]);

  // iOS Safari hanya menjalankan :active jika ada listener touchstart di <body>.
  // Dibutuhkan agar animasi zoom pada kartu bekerja saat disentuh di HP.
  useEffect(() => {
    const noop = () => {};
    document.body.addEventListener("touchstart", noop, { passive: true });
    return () => document.body.removeEventListener("touchstart", noop);
  }, []);

  return (
    <section className={styles.hero}>
      <div className={styles.bingkai}>
        <div
          ref={relRef}
          className={styles.rel}
          onScroll={() => {
            mulaiTimer();
            if (relRef.current?.style.scrollSnapType === "none") pulihkanSnap();
          }}
          onTouchStart={berhentiTimer}
          onTouchEnd={mulaiTimer}
          onTouchCancel={mulaiTimer}
        >
          {daftarFoto.map((foto, index) => (
            <div className={styles.slide} key={foto.id}>
              <Image
                src={foto.foto}
                alt={foto.alt}
                fill
                sizes="100vw"
                preload={index === 0}
                className={styles.foto}
                style={{
                  objectPosition: foto.posisi || "50% 50%",
                }}
              />
            </div>
          ))}
        </div>

        {daftarFoto.length > 1 && (
          <>
            <button
              className={`${styles.panah} ${styles.kiri}`}
              aria-label="Foto sebelumnya"
              onClick={() => geser(-1)}
            >
              ‹
            </button>
            <button
              className={`${styles.panah} ${styles.kanan}`}
              aria-label="Foto berikutnya"
              onClick={() => geser(1)}
            >
              ›
            </button>
          </>
        )}

        <div className={styles.teks}>
          <h1 className={styles.nama}>{klub.nama}</h1>
          <p className={styles.keterangan}>Tim futsal dan mini soccer</p>
        </div>
      </div>
    </section>
  );
}
