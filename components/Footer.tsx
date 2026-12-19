"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { klub } from "@/data/klub";
import styles from "./Footer.module.css";

type Tautan = { label: string; url: string };

function Daftar({ judul, data }: { judul: string; data: Tautan[] }) {
  const terisi = data.filter((item) => item.url);

  return (
    <div>
      <h2 className={styles.judul}>{judul}</h2>
      {terisi.length === 0 ? (
        <p>IG : Bata Merah FC</p>
      ) : (
        <ul className={styles.daftar}>
          {terisi.map((item) => (
            <li key={item.label}>
              <a
                href={item.url}
                target={item.url.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                className={styles.tautan}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Footer() {
  const pathname = usePathname();

  // Sembunyikan footer pada halaman admin
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className={styles.footer}>
      <div className={styles.isi}>
        <p className={styles.nama}>{klub.nama}</p>

        <Daftar
          judul="Kontak"
          data={[
            {
              label: "WhatsApp",
              url: klub.whatsapp && `https://wa.me/${klub.whatsapp}`,
            },
            { label: "Email", url: klub.email && `mailto:${klub.email}` },
          ]}
        />

        <Daftar
          judul="Media Sosial"
          data={[
            { label: "Instagram", url: klub.instagram },
            { label: "TikTok", url: klub.tiktok },
            { label: "YouTube", url: klub.youtube },
          ]}
        />

        <div>
          <h2 className={styles.judul}>Informasi</h2>
          <Link href="/syarat-ketentuan" className={styles.tautan}>
            Syarat dan Ketentuan
          </Link>
        </div>
      </div>

      <p className={styles.hakCipta}>© {klub.nama}</p>
    </footer>
  );
}