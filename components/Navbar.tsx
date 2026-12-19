"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { klub } from "@/data/klub";
import styles from "./Navbar.module.css";

const tentangKlub = [
  { href: "/profil", label: "Profil & Sejarah" },
  { href: "/pemain", label: "Susunan Pemain" },
  { href: "/syarat-ketentuan", label: "Syarat dan Ketentuan" },
];

const menuLain = [
  { href: "/", label: "Beranda" },
  { href: "/booking", label: "Booking" },
  { href: "/media", label: "Media" },
];

export default function Navbar() {
  const pathname = usePathname();

  // Sembunyikan navbar pada seluruh halaman admin
  if (pathname.startsWith("/admin")) return null;

  const [menuBuka, setMenuBuka] = useState(false);
  const [dropdownBuka, setDropdownBuka] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const tentangRef = useRef<HTMLLIElement>(null);

  // Tutup menu saat klik di luar atau menekan Esc
  useEffect(() => {
    function klikDiLuar(e: PointerEvent) {
      const target = e.target as Node;
      if (!headerRef.current?.contains(target)) setMenuBuka(false);
      if (!tentangRef.current?.contains(target)) setDropdownBuka(false);
    }
    function tekanTombol(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuBuka(false);
        setDropdownBuka(false);
      }
    }
    document.addEventListener("pointerdown", klikDiLuar);
    document.addEventListener("keydown", tekanTombol);
    return () => {
      document.removeEventListener("pointerdown", klikDiLuar);
      document.removeEventListener("keydown", tekanTombol);
    };
  }, []);

  function tutupSemua() {
    setMenuBuka(false);
    setDropdownBuka(false);
  }

  const diTentangKlub = tentangKlub.some((item) => item.href === pathname);

  return (
    <header className={styles.header} ref={headerRef}>
      <nav className={styles.nav} aria-label="Menu utama">
        <Link href="/" className={styles.logo} onClick={tutupSemua}>
          {klub.logo ? (
            <Image
              src={klub.logo}
              alt=""
              width={52}
              height={52}
              className={styles.gambarLogo}
            />
          ) : (
            <span className={styles.logoSementara} aria-hidden="true">
              BM
            </span>
          )}
          <span>{klub.nama}</span>
        </Link>

        <button
          type="button"
          className={styles.hamburger}
          aria-label={menuBuka ? "Tutup menu" : "Buka menu"}
          aria-expanded={menuBuka}
          aria-controls="menu-utama"
          onClick={() => setMenuBuka(!menuBuka)}
        >
          <span />
          <span />
          <span />
        </button>

        <ul
          id="menu-utama"
          className={`${styles.menu} ${menuBuka ? styles.terbuka : ""}`}
        >
          {menuLain.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`${styles.tautan} ${
                  pathname === item.href ? styles.aktif : ""
                }`}
                onClick={tutupSemua}
              >
                {item.label}
              </Link>
            </li>
          ))}

          <li className={styles.tentang} ref={tentangRef}>
            <button
              type="button"
              className={`${styles.tautan} ${
                diTentangKlub ? styles.aktif : ""
              }`}
              aria-expanded={dropdownBuka}
              onClick={() => setDropdownBuka(!dropdownBuka)}
            >
              Tentang Klub <span aria-hidden="true">▾</span>
            </button>
            <ul
              className={`${styles.submenu} ${
                dropdownBuka ? styles.terbuka : ""
              }`}
            >
              {tentangKlub.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`${styles.tautan} ${
                      pathname === item.href ? styles.aktif : ""
                    }`}
                    onClick={tutupSemua}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        </ul>
      </nav>
    </header>
  );
}
