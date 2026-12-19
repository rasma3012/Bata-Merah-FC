"use client";

import { useEffect, useRef, type ReactNode } from "react";

export default function GulirHorizontal({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const elemen = ref.current;
    if (!elemen) return;
    const daftar: HTMLDivElement = elemen;

    const saatRoda = (e: WheelEvent) => {
      // Zoom (Ctrl) dan Shift + roda sudah ditangani browser
      if (e.ctrlKey || e.shiftKey) return;

      // Gerakan horizontal alami (trackpad) dibiarkan
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;

      // Tidak ada yang bisa digeser
      if (daftar.scrollWidth <= daftar.clientWidth) return;

      // Kolom alasan penolakan yang punya scroll sendiri dibiarkan
      const area = (e.target as Element | null)?.closest("textarea");
      if (area && area.scrollHeight > area.clientHeight) return;

      // Samakan satuan roda (piksel, baris, atau halaman)
      const geser =
        e.deltaMode === 1
          ? e.deltaY * 16
          : e.deltaMode === 2
          ? e.deltaY * daftar.clientWidth
          : e.deltaY;

      // Di ujung daftar, biarkan halaman yang bergulir
      const maks = daftar.scrollWidth - daftar.clientWidth;
      const diAwal = daftar.scrollLeft <= 0 && geser < 0;
      const diAkhir = daftar.scrollLeft >= maks - 1 && geser > 0;
      if (diAwal || diAkhir) return;

      e.preventDefault();
      daftar.scrollLeft += geser;
    };

    daftar.addEventListener("wheel", saatRoda, { passive: false });
    return () => daftar.removeEventListener("wheel", saatRoda);
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
