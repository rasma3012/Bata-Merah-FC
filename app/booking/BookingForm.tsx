"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { ajukanBooking } from "./actions";
import styles from "./Booking.module.css";

function normalisasiNama(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

function normalisasiWhatsapp(value: string) {
  let nomor = value.replace(/\D/g, "");

  if (nomor.startsWith("62")) {
    nomor = `0${nomor.slice(2)}`;
  } else if (nomor.startsWith("8")) {
    nomor = `0${nomor}`;
  }

  return nomor;
}

function normalisasiRentangJam(value: string) {
  const input = value.trim().replace(/\./g, ":").replace(/[–—−]/g, "-");

  const cocok = input.match(/^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})$/);

  if (!cocok) {
    return {
      value: input,
      error: "Gunakan format jam mulai - jam selesai. Contoh: 08:00 - 10:00.",
    };
  }

  const jamMulai = Number(cocok[1]);
  const menitMulai = Number(cocok[2]);
  const jamSelesai = Number(cocok[3]);
  const menitSelesai = Number(cocok[4]);

  if (
    jamMulai > 23 ||
    jamSelesai > 23 ||
    menitMulai > 59 ||
    menitSelesai > 59
  ) {
    return {
      value: input,
      error: "Jam atau menit tidak valid.",
    };
  }

  const mulai = jamMulai * 60 + menitMulai;
  const selesai = jamSelesai * 60 + menitSelesai;

  if (selesai <= mulai) {
    return {
      value: input,
      error: "Jam selesai harus lebih besar daripada jam mulai.",
    };
  }

  return {
    value:
      `${String(jamMulai).padStart(2, "0")}:${String(menitMulai).padStart(
        2,
        "0"
      )}` +
      " - " +
      `${String(jamSelesai).padStart(2, "0")}:${String(menitSelesai).padStart(
        2,
        "0"
      )}`,
    error: "",
  };
}

function TombolKirim() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" className={styles.tombol} disabled={pending}>
      {pending ? "Mengirim Permintaan..." : "Kirim Permintaan Booking"}
    </button>
  );
}

export default function BookingForm({ today }: { today: string }) {
  const [rentangJam, setRentangJam] = useState("");
  const [errorJam, setErrorJam] = useState("");

  function handleJamChange(value: string) {
    setRentangJam(value);
    setErrorJam("");
  }

  function handleJamBlur() {
    if (!rentangJam.trim()) return;

    const hasil = normalisasiRentangJam(rentangJam);

    setRentangJam(hasil.value);
    setErrorJam(hasil.error);
  }

  return (
    <form action={ajukanBooking} className={styles.form}>
      <label>
        Nama Tim
        <input
          name="nama_tim"
          type="text"
          placeholder="Contoh: BATA MERAH FC"
          autoComplete="organization"
          required
          maxLength={120}
          onBlur={(event) => {
            event.currentTarget.value = normalisasiNama(
              event.currentTarget.value
            );
          }}
        />
      </label>

      <label>
        Penanggung Jawab
        <input
          name="penanggung_jawab"
          type="text"
          placeholder="Nama penanggung jawab"
          autoComplete="name"
          required
          maxLength={120}
          onBlur={(event) => {
            event.currentTarget.value = normalisasiNama(
              event.currentTarget.value
            );
          }}
        />
      </label>

      <label>
        WhatsApp
        <input
          name="whatsapp"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="08xxxxxxxxxx"
          required
          minLength={9}
          maxLength={20}
          onBlur={(event) => {
            event.currentTarget.value = normalisasiWhatsapp(
              event.currentTarget.value
            );
          }}
        />
      </label>

      <label>
        Tanggal Pertandingan
        <input name="tanggal" type="date" min={today} required />
      </label>

      <label>
        Jam Pertandingan (Mulai - Selesai)
        <input
          name="rentang_jam"
          type="text"
          inputMode="text"
          placeholder="08:00 - 10:00"
          value={rentangJam}
          onChange={(event) => handleJamChange(event.target.value)}
          onBlur={handleJamBlur}
          aria-invalid={Boolean(errorJam)}
          required
        />
        {errorJam && <small className={styles.fieldError}>{errorJam}</small>}
      </label>

      <label>
        Jenis Pertandingan
        <select name="jenis" defaultValue="Futsal" required>
          <option value="Futsal">Futsal</option>
          <option value="Mini Soccer">Mini Soccer</option>
        </select>
      </label>

      <label className={styles.penuh}>
        Lokasi / Lapangan
        <input
          name="lokasi"
          type="text"
          placeholder="Contoh: BTM Stadium"
          autoComplete="street-address"
          required
          maxLength={160}
          onBlur={(event) => {
            event.currentTarget.value = normalisasiNama(
              event.currentTarget.value
            );
          }}
        />
      </label>

      <TombolKirim />
    </form>
  );
}
