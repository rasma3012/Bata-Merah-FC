import Image from "next/image";
import Link from "next/link";
import { jadwalMendatang } from "@/data/jadwal";
import { klub } from "@/data/klub";
import { formatTanggal } from "@/data/tanggal";
import styles from "./JadwalCuplikan.module.css";

export default async function JadwalCuplikan() {
  const daftar = await jadwalMendatang(3);

  return (
    <section className={styles.bagian} aria-labelledby="judul-jadwal">
      <div className={styles.isi}>
        <div className={styles.kepala}>
          <h2 id="judul-jadwal" className={styles.judul}>
            Jadwal Tanding
          </h2>
          <Link href="/booking" className={styles.tombol}>
            Booking Tanding
          </Link>
        </div>

        {daftar.length === 0 ? (
          <p className={styles.kosong}>Belum ada jadwal tanding yang terisi.</p>
        ) : (
          <ul className={`grid-kartu ${styles.daftar}`}>
            {daftar.map((item) => (
              <li
                key={`${item.tanggal}-${item.jam}-${item.lokasi}`}
                className={styles.kartu}
              >
                <div className={`foto-kartu ${styles.foto}`}>
                  <Image
                    src={item.foto || klub.logo}
                    alt={item.foto ? `Foto jadwal melawan ${item.lawan}` : ""}
                    fill
                    sizes="(min-width: 900px) 400px, (min-width: 600px) 50vw, 100vw"
                    className={item.foto ? undefined : "foto-logo"}
                  />
                </div>
                <p className={styles.jenis}>{item.jenis}</p>
                <h3 className={styles.lawan}>vs {item.lawan}</h3>
                <p>
                  {formatTanggal(item.tanggal, true)}, pukul {item.jam}
                </p>
                <p className={styles.lokasi}>{item.lokasi}</p>
              </li>
            ))}
          </ul>
        )}

        <p className={styles.catatan}>
          Jadwal baru pasti setelah dikonfirmasi tim.
        </p>
      </div>
    </section>
  );
}