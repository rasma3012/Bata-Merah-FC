import type { Metadata } from "next";
import Link from "next/link";
import { klub } from "@/data/klub";
import styles from "./SyaratKetentuan.module.css";

export const metadata: Metadata = { title: "Syarat dan Ketentuan" };

type Bagian = {
  judul: string;
  butir: string[];
};

// TEKS SEMENTARA: sesuaikan dengan aturan asli Bata Merah FC.
// Satu bagian = satu judul. Satu butir = satu poin. Tambah atau kurangi sesuai kebutuhan.
const daftarBagian: Bagian[] = [
  {
    judul: "Pengajuan Booking",
    butir: [
      "Pengajuan dilakukan melalui halaman Booking dengan mengisi nama tim, penanggung jawab, nomor WhatsApp, tanggal, jam mulai dan selesai, jenis pertandingan (Futsal atau Mini Soccer), serta lokasi atau lapangan.",
      "Seluruh data harus diisi dengan benar. Nomor WhatsApp harus aktif karena dipakai untuk konfirmasi.",
      "Tanggal pertandingan tidak boleh lebih awal dari hari ini, dan jam selesai harus lebih besar daripada jam mulai.",
    ],
  },
  {
    judul: "Status dan Konfirmasi",
    butir: [
      "Booking yang berhasil dikirim mendapat nomor referensi dan berstatus Menunggu Konfirmasi. Status ini belum berarti pertandingan sudah pasti.",
      "Tim Bata Merah FC akan memeriksa permintaan Anda dan menghubungi penanggung jawab melalui WhatsApp.",
      "Anda dianjurkan menghubungi Bata Merah FC lewat tombol WhatsApp yang muncul setelah booking terkirim, dengan menyertakan nomor referensi.",
      "Jadwal baru ditampilkan di website setelah dikonfirmasi oleh tim.",
    ],
  },
  {
    judul: "Ketersediaan Jadwal",
    butir: [
      "Satu tanggal dan jam hanya dapat dipakai untuk satu pertandingan. Jika jadwal yang Anda pilih sudah terisi, silakan pilih waktu lain.",
      "Bata Merah FC berhak menolak atau mengusulkan perubahan waktu dan lokasi jika jadwal yang diajukan tidak memungkinkan.",
    ],
  },
  {
    judul: "Perubahan dan Pembatalan",
    butir: [
      "Perubahan atau pembatalan jadwal disampaikan sedini mungkin kepada Bata Merah FC melalui WhatsApp.",
      "Tim yang tidak dapat hadir diharapkan memberi kabar agar lawan dan pengelola lapangan tidak dirugikan.",
    ],
  },
  {
    judul: "Pelaksanaan Pertandingan",
    butir: [
      "Pertandingan bersifat persahabatan dan dijalankan dengan semangat sportivitas.",
      "Kedua tim diharapkan hadir tepat waktu sesuai jadwal yang sudah dikonfirmasi.",
      "Biaya sewa lapangan serta hal teknis lain, seperti jumlah pemain dan wasit, disepakati bersama sebelum pertandingan.",
    ],
  },
  {
    judul: "Keselamatan dan Tanggung Jawab",
    butir: [
      "Setiap tim bertanggung jawab atas kondisi kesehatan dan keselamatan pemainnya masing-masing.",
      "Setiap tim wajib menjaga fasilitas lapangan dan mengikuti aturan tempat pertandingan.",
    ],
  },
  {
    judul: "Data Pribadi",
    butir: [
      "Data yang Anda kirim melalui formulir digunakan untuk keperluan konfirmasi dan pengaturan jadwal pertandingan.",
      "Dengan mengirim formulir, penanggung jawab menyetujui dihubungi melalui nomor WhatsApp yang dicantumkan.",
    ],
  },
  {
    judul: "Perubahan Ketentuan",
    butir: [
      "Ketentuan ini dapat diperbarui sewaktu-waktu. Versi terbaru selalu ditampilkan pada halaman ini.",
    ],
  },
];

export default function SyaratKetentuan() {
  return (
    <main className={styles.halaman}>
      <article className={styles.kartu}>
        <p className={styles.label}>Ketentuan</p>
        <h1 className={styles.judul}>Syarat dan Ketentuan</h1>

        <p className={styles.pembuka}>
          Ketentuan berikut berlaku bagi setiap tim yang mengajukan pertandingan
          persahabatan dengan {klub.nama} melalui website ini. Dengan mengirim
          formulir booking, Anda dianggap telah membaca dan menyetujui ketentuan
          ini.
        </p>

        <hr className={styles.garis} />

        {daftarBagian.map((bagian, index) => (
          <section key={bagian.judul} className={styles.bagian}>
            <h2 className={styles.subjudul}>
              {index + 1}. {bagian.judul}
            </h2>
            <ul className={styles.daftar}>
              {bagian.butir.map((butir) => (
                <li key={butir}>{butir}</li>
              ))}
            </ul>
          </section>
        ))}

        <p className={styles.penutup}>
          Ada pertanyaan?{" "}
          <a
            href={`https://wa.me/${klub.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Hubungi kami lewat WhatsApp
          </a>{" "}
          atau langsung <Link href="/booking">ajukan booking</Link>.
        </p>
      </article>
    </main>
  );
}
