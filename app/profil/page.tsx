import type { Metadata } from "next";
import Image from "next/image";
import { klub } from "@/data/klub";
import styles from "./Profil.module.css";

export const metadata: Metadata = { title: "Profil & Sejarah" };

const paragrafSejarah = [
  "Bata Merah FC adalah tim futsal dan mini soccer yang berawal dari sekelompok teman satu lingkungan kost yang gemar bermain sepak bola. Dari sekadar bermain bersama di sela kesibukan, kebiasaan itu tumbuh menjadi tim yang berlatih dan bertanding secara rutin.",
  "Nama Bata Merah dipilih karena kostan & melambangkan semangat kebersamaan. Bata disusun satu demi satu hingga menjadi dinding yang kokoh, sama seperti tim yang kuat karena para pemainnya saling menopang, bukan karena satu orang saja.",
  "Seiring waktu, Bata Merah FC mulai menjajal pertandingan persahabatan melawan berbagai tim, baik di cabang futsal maupun mini soccer. Setiap pertandingan menjadi ajang belajar untuk memperbaiki kerja sama, membangun mental bertanding, dan mempererat hubungan antar pemain.",
  "Kerja keras itu membuahkan hasil ketika Bata Merah FC berhasil menjuarai Mini Trofeo dalam event yang diselenggarakan Team White Lizard. Gelar tersebut menjadi pencapaian yang membanggakan dan semakin memantapkan langkah tim ke depan.",
  "Kini Bata Merah FC terbuka untuk pertandingan persahabatan. Tim lain yang ingin menjajal kekuatan kami dapat mengajukan jadwal melalui halaman Booking, dan kami senang menyambut siapa pun yang ingin bermain bola dengan sportif.",
];

export default function Profil() {
  return (
    <main className={styles.halaman}>
      <div className={styles.isi}>
        <div className={styles.teks}>
          <p className={styles.label}>Sejarah</p>
          <h1 className={styles.judul}>{klub.nama}</h1>

          {paragrafSejarah.map((paragraf, index) => (
            <p key={index} className={styles.paragraf}>
              {paragraf}
            </p>
          ))}
        </div>

        <div className={styles.media}>
          <Image
            src={klub.logo}
            alt={`Logo ${klub.nama}`}
            fill
            sizes="(min-width: 900px) 480px, (min-width: 480px) 420px, 100vw"
            className={styles.gambar}
          />
        </div>
      </div>
    </main>
  );
}
