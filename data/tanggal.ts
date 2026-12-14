export function hariIni(): string {
          return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" });
        }
        
        export function formatTanggal(tanggal: string, denganHari = false): string {
          return new Date(`${tanggal}T00:00:00+07:00`).toLocaleDateString("id-ID", {
            weekday: denganHari ? "long" : undefined,
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "Asia/Jakarta",
          });
        }