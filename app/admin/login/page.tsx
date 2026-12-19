import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import LoginForm from "./LoginForm";
import fotoLatar from "./foto-tim-3.jpg";
import logo from "./logo.png";
import styles from "./login.module.css";

export const metadata: Metadata = {
  title: "Login Admin",
};

type Props = {
  searchParams: Promise<{ error?: string }>;
};

function ambilPesan(kode?: string) {
  switch (kode) {
    case "not-admin":
      return "Akun ini belum terdaftar sebagai admin Bata Merah FC.";
    case "login":
      return "Email atau password salah.";
    case "empty":
      return "Email dan password wajib diisi.";
    default:
      return "";
  }
}

export default function LoginPage({ searchParams }: Props) {
  return (
    <main className={styles.halaman}>
      <div className={styles.latar} aria-hidden="true">
        <Image
          src={fotoLatar}
          alt=""
          fill
          sizes="(min-width: 0px) 100vw"
          quality={70}
          placeholder="blur"
          loading="eager"
          fetchPriority="high"
          className={styles.foto}
        />
      </div>

      <section className={styles.card}>
        {/* Kiri (desktop) / atas (mobile): identitas */}
        <div className={styles.kiri}>
          <div className={styles.merek}>
            <Image
              src={logo}
              alt=""
              width={64}
              height={64}
              className={styles.logo}
              loading="eager"
            />
            Bata Merah FC
          </div>

          <div>
            <h1 className={styles.judul}>Login Admin</h1>
            <p className={styles.deskripsi}>
              Masuk menggunakan akun yang sudah didaftarkan sebagai admin.
            </p>
          </div>
        </div>

        {/* Kanan (desktop) / bawah (mobile): form */}
        <div className={styles.kanan}>
          {/* Hanya pesan error yang membaca searchParams, jadi sisa halaman
              tetap tampil langsung tanpa menunggu. */}
          <Suspense fallback={null}>
            <PesanError searchParams={searchParams} />
          </Suspense>

          <LoginForm />

          <Link href="/" className={styles.kembali}>
            Kembali ke website
          </Link>
        </div>
      </section>
    </main>
  );
}

async function PesanError({ searchParams }: Props) {
  const { error } = await searchParams;
  const pesan = ambilPesan(error);

  if (!pesan) return null;

  return (
    <p role="alert" className={styles.error}>
      {pesan}
    </p>
  );
}
