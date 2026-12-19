import Image from "next/image";
import Link from "next/link";
import { klub } from "@/data/klub";
import { formatTanggal } from "@/data/tanggal";
import styles from "./JadwalCuplikan.module.css";

type JadwalRow = {
  id: number;
  tanggal: string;
  jam: string;
  lawan: string;
  lokasi: string;
  jenis: string;
  foto: string | null;
  jam_selesai: string | null;
};

export default function JadwalCuplikan({ daftar }: { daftar: JadwalRow[] }) {
  return (
    <section className={styles.bagian}>
      <div className={styles.isi}>
        <div className={styles.kepala}>
          <h2 className={styles.judul}>Jadwal Tanding</h2>
          <Link href="/booking" className={styles.tombol}>
            Booking Tanding
          </Link>
        </div>

        {daftar.length === 0 ? (
          <p className={styles.kosong}>Belum ada jadwal tanding.</p>
        ) : (
          <ul className={`grid-kartu ${styles.daftar}`}>
            {daftar.map((item) => (
              <li key={item.id} className={styles.kartu}>
                <div className={`foto-kartu ${styles.foto}`}>
                  <Image
                    src={item.foto || klub.logo}
                    alt={item.foto ? `Jadwal melawan ${item.lawan}` : ""}
                    fill
                    sizes="(min-width: 900px) 400px, 100vw"
                    className={item.foto ? undefined : "foto-logo"}
                  />
                </div>

                <p className={styles.jenis}>{item.jenis}</p>
                <h3 className={styles.lawan}>vs {item.lawan}</h3>
                <p>
                  {formatTanggal(item.tanggal, true)}, pukul{" "}
                  {item.jam.slice(0, 5)}
                  {" - "}
                  {item.jam_selesai?.slice(0, 5) ?? "Jam selesai belum diatur"}
                </p>
                <p className={styles.lokasi}>{item.lokasi}</p>
              </li>
            ))}
          </ul>
        )}

        <p className={styles.catatan}>
          Jadwal baru ditampilkan setelah dikonfirmasi oleh tim.
        </p>
      </div>
    </section>
  );
}
