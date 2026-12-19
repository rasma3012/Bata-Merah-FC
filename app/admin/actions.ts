"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/admin";

type JenisKonten = "jadwal" | "berita" | "slider" | "pemain" | "media";

function teks(form: FormData, nama: string) {
  return String(form.get(nama) ?? "").trim();
}

async function unggahFoto(
  supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"],
  form: FormData,
  folder: JenisKonten
) {
  const file = form.get("foto_file");

  if (!(file instanceof File) || file.size === 0) return null;

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Format foto tidak didukung.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Ukuran foto maksimal 5 MB.");
  }

  const nama = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const path = `${folder}/${Date.now()}-${nama}`;

  const { error } = await supabase.storage.from("media").upload(path, file, {
    cacheControl: "3600",
    contentType: file.type,
    upsert: false,
  });

  if (error) throw new Error("Upload foto gagal.");

  return supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
}

function perbaruiHalaman(jenis: JenisKonten) {
  revalidatePath("/");
  revalidatePath("/admin");

  if (jenis === "jadwal") revalidatePath("/booking");
  if (jenis === "berita" || jenis === "media") revalidatePath("/media");
  if (jenis === "pemain") revalidatePath("/pemain");
}

export async function simpanKonten(form: FormData) {
  const { supabase } = await requireAdmin();

  const jenis = teks(form, "jenis") as JenisKonten;
  const id = teks(form, "id");
  const nomorId = id ? Number(id) : null;

  if (!["jadwal", "berita", "slider", "pemain", "media"].includes(jenis)) {
    redirect("/admin?status=error");
  }

  if (id && (!Number.isSafeInteger(nomorId) || Number(nomorId) <= 0)) {
    redirect("/admin?status=error");
  }

  let foto = teks(form, "foto_lama") || null;

  try {
    foto = (await unggahFoto(supabase, form, jenis)) ?? foto;
  } catch {
    redirect(`/admin?tab=${jenis}&status=upload-error`);
  }

  let nilai: Record<string, unknown>;

  if (jenis === "jadwal") {
    const tanggal = teks(form, "tanggal");
    const rentangJam = teks(form, "rentang_jam");

    const cocokJam = rentangJam.match(
      /^([01]\d|2[0-3]):([0-5]\d)\s*-\s*([01]\d|2[0-3]):([0-5]\d)$/
    );

    const jam = cocokJam ? `${cocokJam[1]}:${cocokJam[2]}` : "";

    const jamSelesai = cocokJam ? `${cocokJam[3]}:${cocokJam[4]}` : "";

    const tipe = teks(form, "jenis_pertandingan");
    const lawan = teks(form, "lawan");
    const lokasi = teks(form, "lokasi");

    if (
      !tanggal ||
      !cocokJam ||
      jamSelesai <= jam ||
      !["Futsal", "Mini Soccer"].includes(tipe) ||
      !lawan ||
      !lokasi
    ) {
      redirect("/admin?tab=jadwal&status=error");
    }

    let cekJadwal = supabase
      .from("jadwal")
      .select("id")
      .eq("tanggal", tanggal)
      .eq("jam", jam);

    if (nomorId) cekJadwal = cekJadwal.neq("id", nomorId);

    const [jadwalBentrok, bookingMenunggu] = await Promise.all([
      cekJadwal.limit(1),
      supabase
        .from("booking")
        .select("id")
        .eq("tanggal", tanggal)
        .eq("jam", jam)
        .eq("status", "menunggu")
        .limit(1),
    ]);

    if (jadwalBentrok.error || bookingMenunggu.error) {
      redirect("/admin?tab=jadwal&status=error");
    }

    if (jadwalBentrok.data?.length || bookingMenunggu.data?.length) {
      redirect("/admin?tab=jadwal&status=conflict");
    }

    nilai = {
      tanggal,
      jam,
      jam_selesai: jamSelesai,
      jenis: tipe,
      lawan,
      lokasi,
      foto,
    };
  } else if (jenis === "berita") {
    const tanggal = teks(form, "tanggal");
    const judul = teks(form, "judul");
    const ringkasan = teks(form, "ringkasan");

    if (!tanggal || !judul || !ringkasan) {
      redirect("/admin?tab=berita&status=error");
    }

    nilai = { tanggal, judul, ringkasan, foto };
  } else if (jenis === "slider") {
    const alt = teks(form, "alt");
    const posisi = teks(form, "posisi") || "50% 50%";
    const urutan = Number(teks(form, "urutan") || 0);

    if (!alt || !foto || !Number.isInteger(urutan)) {
      redirect("/admin?tab=slider&status=error");
    }

    nilai = { alt, foto, posisi, urutan };
  } else if (jenis === "pemain") {
    const nama = teks(form, "nama");
    const posisi = teks(form, "posisi");
    const nomor = Number(teks(form, "nomor_punggung"));
    const urutan = Number(teks(form, "urutan") || 0);

    if (
      !nama ||
      !posisi ||
      !Number.isInteger(nomor) ||
      nomor < 0 ||
      !Number.isInteger(urutan)
    ) {
      redirect("/admin?tab=pemain&status=error");
    }

    nilai = {
      nama,
      posisi,
      nomor_punggung: nomor,
      urutan,
      foto,
    };
  } else {
    const judul = teks(form, "judul");
    const deskripsi = teks(form, "deskripsi");
    const youtubeUrl = teks(form, "youtube_url") || null;
    const urutan = Number(teks(form, "urutan") || 0);

    if (youtubeUrl) {
      try {
        const url = new URL(youtubeUrl);
        const hostValid = [
          "youtube.com",
          "www.youtube.com",
          "youtu.be",
          "www.youtu.be",
        ].includes(url.hostname);

        if (!hostValid || url.protocol !== "https:") {
          redirect("/admin?tab=media&status=invalid-url");
        }
      } catch {
        redirect("/admin?tab=media&status=invalid-url");
      }
    }

    if (!judul || !Number.isInteger(urutan) || (!foto && !youtubeUrl)) {
      redirect("/admin?tab=media&status=error");
    }

    nilai = {
      judul,
      deskripsi,
      youtube_url: youtubeUrl,
      foto,
      urutan,
    };
  }

  const hasil = nomorId
    ? await supabase.from(jenis).update(nilai).eq("id", nomorId)
    : await supabase.from(jenis).insert(nilai);

  if (hasil.error) {
    redirect(`/admin?tab=${jenis}&status=error`);
  }

  perbaruiHalaman(jenis);
  redirect(`/admin?tab=${jenis}&status=saved`);
}

export async function hapusKonten(form: FormData) {
  const { supabase } = await requireAdmin();

  const jenis = teks(form, "jenis") as JenisKonten;
  const id = Number(teks(form, "id"));

  if (
    !["jadwal", "berita", "slider", "pemain", "media"].includes(jenis) ||
    !Number.isSafeInteger(id) ||
    id <= 0
  ) {
    redirect("/admin?status=error");
  }

  const { error } = await supabase.from(jenis).delete().eq("id", id);

  if (error) redirect(`/admin?tab=${jenis}&status=error`);

  perbaruiHalaman(jenis);
  redirect(`/admin?tab=${jenis}&status=deleted`);
}

export async function terimaBooking(form: FormData) {
  const { supabase } = await requireAdmin();
  const id = Number(teks(form, "id"));

  if (!Number.isSafeInteger(id) || id <= 0) {
    redirect("/admin?tab=booking&status=error");
  }

  const { error } = await supabase.rpc("konfirmasi_booking", {
    p_booking_id: id,
  });

  revalidatePath("/");
  revalidatePath("/admin");

  redirect(
    error
      ? "/admin?tab=booking&status=conflict"
      : "/admin?tab=booking&status=accepted"
  );
}

export async function tolakBooking(formData: FormData) {
  const { supabase } = await requireAdmin();

  const id = Number(teks(formData, "id"));

  const alasanPenolakan = teks(
    formData,
    "alasan_penolakan"
  ).slice(0, 500);

  if (!Number.isSafeInteger(id) || id <= 0) {
    redirect("/admin?tab=booking&status=error");
  }

  const { data, error } = await supabase
    .from("booking")
    .update({
      status: "ditolak",
      alasan_penolakan: alasanPenolakan || null,
    })
    .eq("id", id)
    .eq("status", "menunggu")
    .select("id")
    .maybeSingle();

  revalidatePath("/admin");

  if (error || !data) {
    redirect("/admin?tab=booking&status=error");
  }

  redirect("/admin?tab=booking&status=rejected");
}

export async function logoutAdmin() {
  const { supabase } = await requireAdmin();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
