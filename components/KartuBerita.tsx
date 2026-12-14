import Image from "next/image";
import type { Berita } from "@/data/berita";
import { klub } from "@/data/klub";
import { formatTanggal } from "@/data/tanggal";
import styles from "./KartuBerita.module.css";

export default function KartuBerita({ berita }: { berita: Berita }) {
  return (
    <article className={styles.kartu}>
      <div className={`foto-kartu ${styles.foto}`}>
        <Image
          src={berita.foto || klub.logo}
          alt={berita.foto ? `Foto berita: ${berita.judul}` : ""}
          fill
          sizes="(min-width: 900px) 400px, (min-width: 600px) 50vw, 100vw"
          className={berita.foto ? undefined : "foto-logo"}
        />
      </div>
      <time className={styles.tanggal} dateTime={berita.tanggal}>
        {formatTanggal(berita.tanggal)}
      </time>
      <h3 className={styles.judul}>{berita.judul}</h3>
      <p>{berita.ringkasan}</p>
    </article>
  );
}