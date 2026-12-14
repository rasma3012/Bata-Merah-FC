import { cacheLife } from "next/cache";
import { hariIni } from "./tanggal";

export type Jadwal = {
  tanggal: string; 
  jam: string; 
  lawan: string; 
  lokasi: string; 
  jenis: "Futsal" | "Mini Soccer";
  foto?: string;
};

export const jadwal: Jadwal[] = [
  {
    tanggal: "2026-12-19",
    jam: "19:00",
    lawan: "Contoh Tim A",
    lokasi: "Contoh Lapangan 1",
    jenis: "Futsal",
  },
  {
    tanggal: "2026-12-26",
    jam: "16:00",
    lawan: "Contoh Tim B",
    lokasi: "Contoh Lapangan 2",
    jenis: "Mini Soccer",
  },
  {
    tanggal: "2027-01-02",
    jam: "20:00",
    lawan: "Contoh Tim C",
    lokasi: "Contoh Lapangan 1",
    jenis: "Futsal",
  },
];


export async function jadwalMendatang(batas?: number): Promise<Jadwal[]> {
  "use cache";
  cacheLife("hours");

  const hariIniStr = hariIni();
  const urut = jadwal
    .filter((item) => item.tanggal >= hariIniStr)
    .sort((a, b) =>
      `${a.tanggal} ${a.jam}`.localeCompare(`${b.tanggal} ${b.jam}`),
    );
  return batas ? urut.slice(0, batas) : urut;
}