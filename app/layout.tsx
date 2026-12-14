import type { Metadata } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import "./globals.css";

const fontIsi = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-isi",
});

const fontJudul = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-judul",
});

export const metadata: Metadata = {
  title: {
    default: "Bata Merah FC",
    template: "%s | Bata Merah FC",
  },
  description: "Website tim futsal dan mini soccer Bata Merah FC.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${fontIsi.variable} ${fontJudul.variable}`}>
      <body>
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}