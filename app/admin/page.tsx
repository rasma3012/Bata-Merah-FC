import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import Image from "next/image";
import { klub } from "@/data/klub";
import { formatTanggal } from "@/data/tanggal";
import { requireAdmin } from "@/lib/supabase/admin";
import {
  simpanKonten,
  hapusKonten,
  terimaBooking,
  tolakBooking,
  logoutAdmin,
} from "./actions";
import styles from "./admin.module.css";
import GulirHorizontal from "./GulirHorizontal";

export const metadata: Metadata = { title: "Dashboard Admin" };

type Jenis = "jadwal" | "berita" | "slider" | "pemain" | "media";

type Item = {
  id: number;
  [key: string]: string | number | null;
};

const tabs = [
  ["booking", "Booking"],
  ["jadwal", "Jadwal"],
  ["berita", "Berita"],
  ["slider", "Slider Beranda"],
  ["pemain", "Pemain"],
  ["media", "Media"],
] as const;

function Ikon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

const ikonTab: Record<string, ReactNode> = {
  booking: (
    <>
      <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="m9 14 2 2 4-4" />
    </>
  ),
  jadwal: (
    <>
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
    </>
  ),
  berita: (
    <>
      <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
      <path d="M18 14h-8" />
      <path d="M15 18h-5" />
      <path d="M10 6h8v4h-8V6Z" />
    </>
  ),
  slider: (
    <>
      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
    </>
  ),
  pemain: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  media: (
    <>
      <circle cx="12" cy="12" r="10" />
      <polygon points="10 8 16 12 10 16 10 8" />
    </>
  ),
};

const ikonLogout: ReactNode = (
  <>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" x2="9" y1="12" y2="12" />
  </>
);

const labelStatus: Record<string, string> = {
  menunggu: "Menunggu konfirmasi",
  diterima: "Diterima",
  ditolak: "Ditolak",
};

const ikonJam: ReactNode = (
  <>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </>
);

const ikonSelesai: ReactNode = (
  <>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </>
);

function KartuInfo({
  tabKey,
  label,
  jumlah,
  perhatian = false,
}: {
  tabKey: string;
  label: string;
  jumlah: number;
  perhatian?: boolean;
}) {
  return (
    <Link
      href={`/admin?tab=${tabKey}`}
      className={`${styles.kartu} ${perhatian ? styles.kartuPerhatian : ""}`}
    >
      <span className={styles.kartuIkon}>
        <Ikon>{ikonTab[tabKey]}</Ikon>
      </span>
      <span className={styles.kartuIsi}>
        <span className={styles.kartuLabel}>{label}</span>
        <strong className={styles.kartuAngka}>{jumlah}</strong>
        {perhatian && <span className={styles.kartuTanda}>Perlu tindakan</span>}
      </span>
      <span className={styles.kartuPanah}>
        <Ikon>
          <path d="m9 18 6-6-6-6" />
        </Ikon>
      </span>
    </Link>
  );
}

function nilai(item: Item | undefined, key: string) {
  return String(item?.[key] ?? "");
}

function FormKonten({ jenis, item }: { jenis: Jenis; item?: Item }) {
  const v = (key: string) => nilai(item, key);

  return (
    <form action={simpanKonten} className={styles.gridForm}>
      <input type="hidden" name="jenis" value={jenis} />
      <input type="hidden" name="id" value={v("id")} />
      <input type="hidden" name="foto_lama" value={v("foto")} />

      {jenis === "jadwal" && (
        <>
          <label>
            Tanggal
            <input
              type="date"
              name="tanggal"
              defaultValue={v("tanggal")}
              required
            />
          </label>
          <label>
            Jam pertandingan (Mulai - Selesai)
            <input
              type="text"
              name="rentang_jam"
              defaultValue={
                v("jam_selesai")
                  ? `${v("jam").slice(0, 5)} - ${v("jam_selesai").slice(0, 5)}`
                  : ""
              }
              placeholder="08:00 - 10:00"
              pattern="([01][0-9]|2[0-3]):[0-5][0-9]\s*-\s*([01][0-9]|2[0-3]):[0-5][0-9]"
              required
            />
          </label>
          <label>
            Jenis pertandingan
            <select
              name="jenis_pertandingan"
              defaultValue={v("jenis") || "Futsal"}
            >
              <option>Futsal</option>
              <option>Mini Soccer</option>
            </select>
          </label>
          <label>
            Tim lawan
            <input name="lawan" defaultValue={v("lawan")} required />
          </label>
          <label>
            Lokasi
            <input name="lokasi" defaultValue={v("lokasi")} required />
          </label>
        </>
      )}

      {jenis === "berita" && (
        <>
          <label>
            Tanggal
            <input
              type="date"
              name="tanggal"
              defaultValue={v("tanggal")}
              required
            />
          </label>
          <label>
            Judul
            <input name="judul" defaultValue={v("judul")} required />
          </label>
          <label className={styles.full}>
            Ringkasan
            <textarea
              name="ringkasan"
              defaultValue={v("ringkasan")}
              rows={3}
              required
            />
          </label>
        </>
      )}

      {jenis === "slider" && (
        <>
          <label>
            Deskripsi foto
            <input name="alt" defaultValue={v("alt")} required />
          </label>
          <label>
            Posisi foto
            <input name="posisi" defaultValue={v("posisi") || "50% 50%"} />
          </label>
          <label>
            Urutan
            <input
              type="number"
              name="urutan"
              defaultValue={v("urutan") || "0"}
            />
          </label>
        </>
      )}

      {jenis === "pemain" && (
        <>
          <label>
            Nama pemain
            <input name="nama" defaultValue={v("nama")} required />
          </label>
          <label>
            Nomor punggung
            <input
              type="number"
              min="0"
              name="nomor_punggung"
              defaultValue={v("nomor_punggung")}
              required
            />
          </label>
          <label>
            Posisi
            <input name="posisi" defaultValue={v("posisi")} required />
          </label>
          <label>
            Urutan
            <input
              type="number"
              name="urutan"
              defaultValue={v("urutan") || "0"}
            />
          </label>
        </>
      )}

      {jenis === "media" && (
        <>
          <label>
            Judul
            <input name="judul" defaultValue={v("judul")} required />
          </label>
          <label>
            Urutan
            <input
              type="number"
              name="urutan"
              defaultValue={v("urutan") || "0"}
            />
          </label>
          <label className={styles.full}>
            Deskripsi
            <textarea name="deskripsi" defaultValue={v("deskripsi")} rows={3} />
          </label>
          <label className={styles.full}>
            URL YouTube
            <input
              type="url"
              name="youtube_url"
              defaultValue={v("youtube_url")}
              placeholder="https://youtube.com/watch?v=..."
            />
          </label>
        </>
      )}

      <label className={styles.full}>
        {item ? "Ganti foto (opsional)" : "Upload foto (opsional)"}
        <input
          type="file"
          name="foto_file"
          accept="image/jpeg,image/png,image/webp"
        />
      </label>

      <button className={styles.tombolUtama} type="submit">
        {item ? "Simpan Perubahan" : "Tambah Data"}
      </button>
    </form>
  );
}

function linkWhatsAppKeputusan(item: Item) {
  let nomor = String(item.whatsapp ?? "").replace(/\D/g, "");

  if (nomor.startsWith("0")) {
    nomor = `62${nomor.slice(1)}`;
  } else if (nomor.startsWith("8")) {
    nomor = `62${nomor}`;
  }

  const referensi = `BMFC-${item.id}`;
  const namaTim = String(item.nama_tim ?? "");
  const tanggal = formatTanggal(String(item.tanggal), true);

  const jamMulai = String(item.jam ?? "").slice(0, 5);
  const jamSelesai = String(item.jam_selesai ?? "").slice(0, 5);

  const waktu = jamSelesai
    ? `${jamMulai} - ${jamSelesai} WIB`
    : `${jamMulai} WIB`;

  let pesan = "";

  if (item.status === "diterima") {
    pesan = [
      `Halo Tim ${namaTim},`,
      "",
      "Kabar baik! Permintaan booking Anda dengan Bata Merah FC telah DISETUJUI.",
      "",
      `Nomor Referensi: ${referensi}`,
      `Tanggal: ${tanggal}`,
      `Waktu: ${waktu}`,
      `Jenis: ${item.jenis}`,
      `Lokasi: ${item.lokasi}`,
      "",
      "Mohon konfirmasi kehadiran dengan membalas pesan ini.",
      "Terima kasih!",
    ].join("\n");
  } else if (item.status === "ditolak") {
    const alasan =
      String(item.alasan_penolakan ?? "").trim() ||
      "Belum dapat disetujui berdasarkan ketersediaan jadwal.";

    pesan = [
      `Halo Tim ${namaTim},`,
      "",
      "Mohon maaf, permintaan booking Anda dengan Bata Merah FC BELUM DAPAT DISETUJUI.",
      "",
      `Nomor Referensi: ${referensi}`,
      `Tanggal: ${tanggal}`,
      `Waktu: ${waktu}`,
      `Alasan: ${alasan}`,
      "",
      "Silakan hubungi kami apabila ingin mengajukan jadwal alternatif.",
      "Terima kasih.",
    ].join("\n");
  }

  return `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;
}

function judulItem(item: Item, jenis: Jenis): string {
  if (jenis === "jadwal") {
    return `${String(item.lawan)} — ${formatTanggal(String(item.tanggal))}`;
  }

  if (jenis === "berita" || jenis === "media") {
    return String(item.judul);
  }

  if (jenis === "slider") {
    return String(item.alt);
  }

  return String(item.nama);
}

export default function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; status?: string }>;
}) {
  return (
    <Suspense fallback={<main className="container">Memuat dashboard...</main>}>
      <KontenAdmin searchParams={searchParams} />
    </Suspense>
  );
}

async function KontenAdmin({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; status?: string }>;
}) {
  // Tunggu request pengguna sebelum mengambil data autentikasi
  await connection();

  const { supabase, user } = await requireAdmin();
  const { tab: requestedTab, status } = await searchParams;

  const tab = tabs.some(([key]) => key === requestedTab)
    ? requestedTab!
    : "booking";

  const [
    bookingResult,
    jadwalResult,
    beritaResult,
    sliderResult,
    pemainResult,
    mediaResult,
  ] = await Promise.all([
    supabase
      .from("booking")
      .select("*")
      .order("dibuat_pada", { ascending: false }),
    supabase.from("jadwal").select("*").order("tanggal").order("jam"),
    supabase.from("berita").select("*").order("tanggal", { ascending: false }),
    supabase.from("slider").select("*").order("urutan"),
    supabase.from("pemain").select("*").order("urutan").order("nomor_punggung"),
    supabase
      .from("media")
      .select("*")
      .order("urutan")
      .order("dibuat_pada", { ascending: false }),
  ]);

  const bookings = (bookingResult.data ?? []) as Item[];
  const daftar: Record<Jenis, Item[]> = {
    jadwal: (jadwalResult.data ?? []) as Item[],
    berita: (beritaResult.data ?? []) as Item[],
    slider: (sliderResult.data ?? []) as Item[],
    pemain: (pemainResult.data ?? []) as Item[],
    media: (mediaResult.data ?? []) as Item[],
  };

  const jumlahMenunggu = bookings.filter(
    (item) => item.status === "menunggu"
  ).length;

  const hariIni = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  const statusGalat = ["conflict", "error", "upload-error", "invalid-url"];

  const pesan: Record<string, string> = {
    accepted: "Booking berhasil diterima dan jadwal dibuat.",
    rejected: "Booking berhasil ditolak.",
    saved: "Data berhasil disimpan.",
    deleted: "Data berhasil dihapus.",
    conflict: "Jadwal berbenturan dengan jadwal yang sudah dikonfirmasi.",
    error: "Data gagal diproses. Periksa kembali isian dan izin database.",
    "upload-error": "Foto gagal diunggah. Maksimal 5 MB, JPG/PNG/WEBP.",
    "invalid-url": "URL video harus berasal dari YouTube.",
  };

  return (
    <div className={styles.halaman}>
      {/* Pengendali menu (tanpa JavaScript):
          - menu-admin   : buka/tutup menu di HP
          - sidebar-ciut : ciutkan/lebarkan sidebar di desktop
          key={tab} membuat menu HP menutup sendiri setelah pindah tab. */}
      <input
        key={tab}
        id="menu-admin"
        type="checkbox"
        className={styles.menuToggle}
        aria-label="Buka atau tutup menu"
      />
      <input
        id="sidebar-ciut"
        type="checkbox"
        className={styles.ciutToggle}
        aria-label="Ciutkan atau lebarkan sidebar"
      />

      {/* Lapisan gelap di belakang menu HP, klik untuk menutup */}
      <label
        htmlFor="menu-admin"
        className={styles.overlay}
        aria-hidden="true"
      />

      <aside className={styles.sidebar}>
        <div className={styles.merek}>
          <span className={styles.merekLogo} aria-hidden="true">
            <Image src={klub.logo} alt="" width={40} height={40} />
          </span>
          <div>
            <p className={styles.merekNama}>Bata Merah FC</p>
            <p className={styles.merekSub}>Dashboard Admin</p>
          </div>
        </div>

        <nav className={styles.tabs} aria-label="Menu dashboard">
          {tabs.map(([key, label]) => (
            <Link
              key={key}
              href={`/admin?tab=${key}`}
              className={tab === key ? styles.tabAktif : styles.tab}
              aria-current={tab === key ? "page" : undefined}
            >
              <Ikon>{ikonTab[key]}</Ikon>
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        <div className={styles.sidebarFoot}>
          <div className={styles.pengguna}>
            <span className={styles.avatar} aria-hidden="true">
              {(user.email ?? "A").charAt(0).toUpperCase()}
            </span>
            <div className={styles.penggunaInfo}>
              <p className={styles.penggunaEmail}>{user.email}</p>
              <p className={styles.penggunaPeran}>Administrator</p>
            </div>
          </div>
          <form action={logoutAdmin}>
            <button
              type="submit"
              className={`${styles.tombolBahaya} ${styles.logout}`}
            >
              <Ikon>{ikonLogout}</Ikon>
              <span>Keluar</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Tombol bulat untuk ciutkan/lebarkan sidebar (desktop) */}
      <label htmlFor="sidebar-ciut" className={styles.ciut}>
        <Ikon>
          <path d="m15 18-6-6 6-6" />
        </Ikon>
        <span className={styles.sr}>Ciutkan atau lebarkan sidebar</span>
      </label>

      <div className={styles.utama}>
        {/* Bar atas dengan hamburger (HP/tablet) */}
        <div className={styles.topbar}>
          <label htmlFor="menu-admin" className={styles.hamburger}>
            <Ikon>
              <path d="M4 7h16M4 12h16M4 17h16" />
            </Ikon>
            <span className={styles.sr}>Buka menu</span>
          </label>
          <p className={styles.topbarJudul}>
            {tabs.find(([key]) => key === tab)?.[1]}
          </p>
        </div>

        <main className={styles.konten}>
          <header className={styles.kepala}>
            <div className={styles.penendang} aria-hidden="true">
              <div className={styles.penendangFoto}>
                <Image
                  src="/penendang.png"
                  alt=""
                  width={400}
                  height={500}
                  loading="eager"
                  unoptimized
                  className={styles.penendangGambar}
                />
                <svg className={styles.penendangBola} viewBox="0 0 20 20">
                  <circle cx="10" cy="10" r="9" fill="#fff" />
                  <path d="M10 6 L14 9 L12.5 13.5 H7.5 L6 9 Z" fill="#1c0f0b" />
                  <path
                    d="M10 6 V1 M14 9 L18.5 7.5 M12.5 13.5 L15.5 17 M7.5 13.5 L4.5 17 M6 9 L1.5 7.5"
                    stroke="#1c0f0b"
                  />
                </svg>
              </div>
            </div>
            <div>
              <p className={styles.eyebrow}>Bata Merah FC</p>
              <h1 className={styles.judul}>Dashboard Admin</h1>

              <div className={styles.kepalaInfo}>
                <span className={styles.chip}>
                  <Ikon>{ikonTab.jadwal}</Ikon>
                  {hariIni}
                </span>

                {jumlahMenunggu > 0 ? (
                  <Link
                    href="/admin?tab=booking"
                    className={`${styles.chip} ${styles.chipAksi}`}
                  >
                    <Ikon>{ikonJam}</Ikon>
                    {jumlahMenunggu} booking menunggu keputusan
                  </Link>
                ) : (
                  <span className={styles.chip}>
                    <Ikon>{ikonSelesai}</Ikon>
                    Tidak ada booking yang menunggu
                  </span>
                )}
              </div>
            </div>
          </header>

          <section className={styles.ringkasan}>
            <KartuInfo
              tabKey="booking"
              label="Booking Menunggu"
              jumlah={jumlahMenunggu}
              perhatian={jumlahMenunggu > 0}
            />
            <KartuInfo
              tabKey="jadwal"
              label="Jadwal"
              jumlah={daftar.jadwal.length}
            />
            <KartuInfo
              tabKey="berita"
              label="Berita"
              jumlah={daftar.berita.length}
            />
            <KartuInfo
              tabKey="slider"
              label="Slider"
              jumlah={daftar.slider.length}
            />
            <KartuInfo
              tabKey="pemain"
              label="Pemain"
              jumlah={daftar.pemain.length}
            />
            <KartuInfo
              tabKey="media"
              label="Media"
              jumlah={daftar.media.length}
            />
          </section>

          {status && pesan[status] && (
            <p
              className={
                statusGalat.includes(status)
                  ? styles.pesanError
                  : styles.pesanSukses
              }
              role={statusGalat.includes(status) ? "alert" : "status"}
            >
              {pesan[status]}
            </p>
          )}

          {tab === "booking" ? (
            <section className={styles.panel}>
              <h2>Permintaan Booking</h2>
              <p>
                Informasi WhatsApp dan penanggung jawab hanya terlihat oleh
                admin.
              </p>

              {bookingResult.error ? (
                <p className={styles.pesanError}>
                  Gagal membaca tabel booking. Periksa policy admin.
                </p>
              ) : bookings.length === 0 ? (
                <p className={styles.kosong}>Belum ada permintaan booking.</p>
              ) : (
                <GulirHorizontal
                  className={`${styles.daftar} ${styles.daftarBooking}`}
                >
                  {bookings.map((item) => (
                    <article key={String(item.id)} className={styles.item}>
                      <h3>{String(item.nama_tim)}</h3>
                      <p>
                        {String(item.jenis)} ·{" "}
                        {formatTanggal(String(item.tanggal), true)} ·{" "}
                        {String(item.jam).slice(0, 5)}
                        {item.jam_selesai
                          ? ` – ${String(item.jam_selesai).slice(0, 5)}`
                          : ""}
                      </p>
                      <p>Lokasi: {String(item.lokasi)}</p>
                      <p>Penanggung jawab: {String(item.penanggung_jawab)}</p>
                      <p>
                        WhatsApp:{" "}
                        <a
                          href={`https://wa.me/${String(item.whatsapp).replace(
                            /\D/g,
                            ""
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {String(item.whatsapp)}
                        </a>
                      </p>
                      <strong
                        className={
                          item.status === "diterima"
                            ? styles.statusDiterima
                            : item.status === "ditolak"
                            ? styles.statusDitolak
                            : styles.statusMenunggu
                        }
                      >
                        Status:{" "}
                        {labelStatus[String(item.status)] ??
                          String(item.status)}
                      </strong>

                      {/* Tombol konfirmasi WhatsApp setelah admin mengambil keputusan */}
                      {item.status === "diterima" && (
                        <a
                          href={linkWhatsAppKeputusan(item)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.tombolUtama}
                        >
                          <span>Konfirmasi Diterima via WhatsApp</span>
                        </a>
                      )}

                      {item.status === "ditolak" && (
                        <a
                          href={linkWhatsAppKeputusan(item)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.tombolBahaya}
                        >
                          <span>Kirim Penolakan via WhatsApp</span>
                        </a>
                      )}

                      {item.status === "menunggu" && (
                        <div className={styles.aksi}>
                          <form action={terimaBooking}>
                            <input
                              type="hidden"
                              name="id"
                              value={String(item.id)}
                            />
                            <button className={styles.tombolUtama}>
                              Terima
                            </button>
                          </form>
                          <form
                            action={tolakBooking}
                            className={styles.gridForm}
                          >
                            <input
                              type="hidden"
                              name="id"
                              value={String(item.id)}
                            />

                            <label className={styles.full}>
                              Alasan penolakan (opsional)
                              <textarea
                                name="alasan_penolakan"
                                rows={2}
                                maxLength={500}
                                placeholder="Contoh: Jadwal lapangan sudah penuh."
                              />
                            </label>

                            <button
                              type="submit"
                              className={styles.tombolBahaya}
                            >
                              Tolak Booking
                            </button>
                          </form>
                        </div>
                      )}
                    </article>
                  ))}
                </GulirHorizontal>
              )}
            </section>
          ) : (
            <section className={styles.panel}>
              <h2>Kelola {tabs.find(([key]) => key === tab)?.[1]}</h2>

              <details
                className={styles.formTambah}
                open={daftar[tab as Jenis].length === 0}
              >
                <summary>Tambah data baru</summary>
                <FormKonten jenis={tab as Jenis} />
              </details>

              <div className={styles.daftar}>
                {daftar[tab as Jenis].map((item) => (
                  <article key={String(item.id)} className={styles.item}>
                    <details>
                      <summary>{judulItem(item, tab as Jenis)}</summary>
                      <FormKonten jenis={tab as Jenis} item={item} />
                    </details>

                    <details className={styles.konfirmasiHapus}>
                      <summary className={styles.tombolBahaya}>Hapus</summary>
                      <form
                        action={hapusKonten}
                        className={styles.konfirmasiIsi}
                      >
                        <input type="hidden" name="jenis" value={tab} />
                        <input
                          type="hidden"
                          name="id"
                          value={String(item.id)}
                        />
                        <p>
                          Hapus data ini? Tindakan ini tidak bisa dibatalkan.
                        </p>
                        <button type="submit" className={styles.tombolBahaya}>
                          Ya, hapus
                        </button>
                      </form>
                    </details>
                  </article>
                ))}
              </div>
            </section>
          )}

          <p className={styles.catatan}>
            Maksimal tiga akun admin. Foto disimpan di Supabase Storage. Format
            JPG, PNG, atau WEBP maksimal 5 MB.
          </p>
        </main>
      </div>
    </div>
  );
}