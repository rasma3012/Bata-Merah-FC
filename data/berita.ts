// Berita tim. Perbarui file ini secara manual.
export type Berita = {
          tanggal: string; // format TAHUN-BULAN-TANGGAL, contoh "2026-12-12"
          judul: string;
          ringkasan: string; // 1-2 kalimat
          foto?: string; // contoh: "/images/berita/latihan.jpg"
        };
        
        // DATA CONTOH. Ganti dengan berita asli.
        export const berita: Berita[] = [
          {
            tanggal: "2026-12-12",
            judul: "Contoh judul berita pertama",
            ringkasan:
              "Ini contoh ringkasan berita. Ganti dengan 1-2 kalimat berita asli tim.",
          },
          {
            tanggal: "2026-12-08",
            judul: "Contoh judul berita kedua",
            ringkasan:
              "Ini contoh ringkasan berita. Ganti dengan 1-2 kalimat berita asli tim.",
          },
          {
            tanggal: "2026-12-01",
            judul: "Contoh judul berita ketiga",
            ringkasan:
              "Ini contoh ringkasan berita. Ganti dengan 1-2 kalimat berita asli tim.",
          },
        ];
        
        // Berita paling baru di urutan pertama.
        export function beritaTerbaru(batas?: number): Berita[] {
          const urut = [...berita].sort((a, b) => b.tanggal.localeCompare(a.tanggal));
          return batas ? urut.slice(0, batas) : urut;
        }