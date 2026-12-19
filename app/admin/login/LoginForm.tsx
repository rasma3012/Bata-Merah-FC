"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { loginAdmin } from "./actions";
import styles from "./login.module.css";

function TombolMasuk() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      className={styles.tombol}
      disabled={pending}
      aria-busy={pending}
    >
      {pending && <span className={styles.spinner} aria-hidden="true" />}
      {pending ? "Memproses..." : "Masuk"}
    </button>
  );
}

export default function LoginForm() {
  const [tampil, setTampil] = useState(false);

  return (
    <form action={loginAdmin} className={styles.form}>
      <div className={styles.field}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="username"
          placeholder="nama@email.com"
          className={styles.input}
          required
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="password">Password</label>
        <div className={styles.passwordWrap}>
          <input
            id="password"
            name="password"
            type={tampil ? "text" : "password"}
            autoComplete="current-password"
            placeholder="••••••••••••"
            className={styles.input}
            required
          />
          <button
            type="button"
            className={styles.toggle}
            onClick={() => setTampil((nilai) => !nilai)}
            aria-controls="password"
            aria-label={tampil ? "Sembunyikan password" : "Lihat password"}
          >
            {tampil ? "Sembunyi" : "Lihat"}
          </button>
        </div>
      </div>

      <TombolMasuk />
    </form>
  );
}
