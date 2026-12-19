"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function hariIni() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
  }).format(new Date());
}

function rapikanWhatsapp(value: string) {
  let nomor = value.replace(/\D/g, "");

  if (nomor.startsWith("0")) {
    nomor = `62${nomor.slice(1)}`;
  } else if (nomor.startsWith("8")) {
    nomor = `62${nomor}`;
  }

  return nomor;
}

export async function ajukanBooking(formData: FormData) {
  // Ambil data formulir
  const namaTim = String(formData.get("nama_tim") ?? "").trim();

  const penanggungJawab = String(formData.get("penanggung_jawab") ?? "").trim();

  const whatsapp = rapikanWhatsapp(String(formData.get("whatsapp") ?? ""));

  const tanggal = String(formData.get("tanggal") ?? "");
  const rentangJam = String(formData.get("rentang_jam") ?? "")
    .trim()
    .replace(/\./g, ":")
    .replace(/[–—−]/g, "-");

  const cocokJam = rentangJam.match(
    /^([01]\d|2[0-3]):([0-5]\d)\s*-\s*([01]\d|2[0-3]):([0-5]\d)$/
  );

  const jam = cocokJam ? `${cocokJam[1]}:${cocokJam[2]}` : "";

  const jamSelesai = cocokJam ? `${cocokJam[3]}:${cocokJam[4]}` : "";

  const jenis = String(formData.get("jenis") ?? "");
  const lokasi = String(formData.get("lokasi") ?? "").trim();

  // Validasi format tanggal
  const tanggalValid = /^\d{4}-\d{2}-\d{2}$/.test(tanggal);

  // Validasi format jam
  const jamValid = /^([01]\d|2[0-3]):[0-5]\d$/.test(jam);

  // Validasi seluruh formulir
  if (
    !namaTim ||
    !penanggungJawab ||
    !tanggalValid ||
    tanggal < hariIni() ||
    !cocokJam ||
    jamSelesai <= jam ||
    !["Futsal", "Mini Soccer"].includes(jenis) ||
    !lokasi ||
    whatsapp.length < 9 ||
    whatsapp.length > 15
  ) {
    redirect("/booking?status=periksa");
  }

  // Koneksi Supabase
  const supabase = await createClient();

  // Simpan booking melalui RPC Supabase
  const { data: bookingId, error } = await supabase.rpc("ajukan_booking", {
    p_nama_tim: namaTim,
    p_penanggung_jawab: penanggungJawab,
    p_whatsapp: whatsapp,
    p_tanggal: tanggal,
    p_jam: jam,
    p_jam_selesai: jamSelesai,
    p_jenis: jenis,
    p_lokasi: lokasi,
  });

  // Penanganan apabila penyimpanan gagal
  if (error) {
    const pesan = error.message.toLowerCase();

    if (
      pesan.includes("sudah terisi") ||
      pesan.includes("sudah terpakai") ||
      pesan.includes("sudah memiliki")
    ) {
      redirect("/booking?status=terisi");
    }

    redirect("/booking?status=gagal");
  }

  // Pastikan ID booking berhasil dikembalikan
  if (bookingId === null || bookingId === undefined) {
    redirect("/booking?status=gagal");
  }

  // Buat nomor referensi booking
  const nomorReferensi = encodeURIComponent(String(bookingId));

  // Arahkan pengguna ke halaman konfirmasi
  redirect(`/booking?status=berhasil&ref=${nomorReferensi}`);
}
