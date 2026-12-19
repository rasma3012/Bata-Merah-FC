import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import { connection } from "next/server";
import BookingForm from "./BookingForm";
import styles from "./Booking.module.css";
import { klub } from "@/data/klub";

export const metadata: Metadata = {
  title: "Booking Jadwal Tanding",
};

type Props = {
  searchParams: Promise<{
    status?: string;
    ref?: string;
  }>;
};

export default function Booking({ searchParams }: Props) {
  return (
    <Suspense fallback={<main className="container">Memuat...</main>}>
      <KontenBooking searchParams={searchParams} />
    </Suspense>
  );
}

async function KontenBooking({ searchParams }: Props) {
  // Menandai bagian ini sebagai rendering dinamis
  await connection();

  const { status, ref } = await searchParams;

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  const pesan =
    status === "periksa"
      ? "Periksa kembali data booking Anda."
      : status === "terisi"
      ? "Jadwal tersebut sudah di booking. Silakan pilih waktu lain."
      : status === "gagal"
      ? "Booking gagal dikirim. Silakan coba kembali."
      : "";

  // Tampilkan halaman sukses setelah booking berhasil disimpan
  if (status === "berhasil" && ref) {
    const pesanWA = [
      "Halo Bata Merah FC.",
      `Saya sudah mengajukan booking dengan nomor referensi BMFC-${ref}.`,
      "Mohon konfirmasi permintaan pertandingan saya.",
    ].join("\n");

    const linkWA = `https://wa.me/${klub.whatsapp}?text=${encodeURIComponent(
      pesanWA
    )}`;

    return (
      <main className="container">
        <section className={styles.kartu}>
          <h1>Booking Berhasil Dikirim!</h1>

          <p className={styles.intro}>
            Permintaan pertandingan Anda berhasil dicatat.
          </p>

          <p>
            Nomor Referensi: <strong>BMFC-{ref}</strong>
          </p>

          <p>
            Status: <strong>MENUNGGU KONFIRMASI</strong>
          </p>

          <p className={styles.catatan}>
            Tim Bata Merah FC akan memeriksa permintaan pertandingan Anda.
          </p>

          <a
            href={linkWA}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.tombol}
          >
            Hubungi Bata Merah FC via WhatsApp
          </a>

          <p className={styles.catatan}>
            WhatsApp akan terbuka di tab baru. Jangan lupa tekan Kirim.
          </p>

          <a href="/booking">Ajukan Booking Lain</a>
        </section>
      </main>
    );
  }

  return (
    <main className="container">
      <section className={styles.kartu}>
        <div className={styles.headerBooking}>
          <div className={styles.identitasKlub}>
            <div className={styles.logoWrapper}>
              <Image
                src={klub.logo}
                alt={`Logo ${klub.nama}`}
                width={64}
                height={64}
                className={styles.logoKlub}
                priority
              />
            </div>

            <div className={styles.identitasText}>
              <p className={styles.namaKlub}>BATA MERAH FC</p>
              <span className={styles.labelKlub}>OFFICIAL FOOTBALL CLUB</span>
            </div>
          </div>

          <div className={styles.garisHeader} />

          <h1 className={styles.judulHeader}>Booking Pertandingan</h1>

          <p className={styles.intro}>
            Ajukan pertandingan persahabatan bersama Bata Merah FC. Tentukan
            jadwal dan informasi pertandingan Anda melalui formulir berikut.
          </p>
        </div>

        {pesan && <p className={styles.notifikasi}>{pesan}</p>}

        <BookingForm today={today} />

        <p className={styles.catatan}>
          Permintaan akan disimpan terlebih dahulu. Setelah berhasil, Anda akan
          mendapatkan nomor referensi dan tombol untuk menghubungi Bata Merah FC
          melalui WhatsApp.
        </p>
      </section>
    </main>
  );
}
