"use client";

import { useState, type FormEvent } from "react";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import styles from "@/app/giris/login.module.css";

export function StudentLoginForm({ returnTo }: { returnTo?: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [remember, setRemember] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/hesap/giris", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password, remember }) });
      const result = await response.json() as { message?: string; role?: string };
      if (!response.ok) throw new Error(result.message);
      const destination = returnTo?.startsWith("/") && !returnTo.startsWith("//")
        ? returnTo
        : result.role === "OGRENCI" ? "/profil" : "/dashboard";
      window.location.assign(destination);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Giriş tamamlanamadı."); }
    finally { setBusy(false); }
  }
  function showHelp(message: string) { setMessage(message); }
  return <>
    <form className={styles.form} onSubmit={submit} aria-label="Test hesabı giriş formu" aria-describedby="login-preview-note">
      <div className={styles.inputRow}>
        <Mail size={26} aria-hidden="true" strokeWidth={1.5} />
        <label className={styles.srOnly} htmlFor="student-email">E-posta adresi</label>
        <input id="student-email" type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="E-posta adresiniz" autoComplete="off" spellCheck={false} required maxLength={254} />
      </div>
      <div className={styles.inputRow}>
        <LockKeyhole size={26} aria-hidden="true" strokeWidth={1.5} />
        <label className={styles.srOnly} htmlFor="student-password">Şifre</label>
        <input id="student-password" type={visible ? "text" : "password"} value={password} onChange={event => setPassword(event.target.value)} placeholder="Şifreniz" autoComplete="off" required maxLength={128} />
        <button className={styles.eye} type="button" aria-label={visible ? "Şifreyi gizle" : "Şifreyi göster"} aria-pressed={visible} onClick={() => setVisible(value => !value)}>
          {visible ? <EyeOff size={21} /> : <Eye size={21} />}
        </button>
      </div>
      <div className={styles.actions}>
        <label className={styles.remember}><input type="checkbox" checked={remember} onChange={event => setRemember(event.target.checked)} /><span>Beni Hatırla</span></label>
        <button className={styles.submit} type="submit" disabled={busy}>{busy ? "GİRİŞ YAPILIYOR…" : "GİRİŞ"}</button>
      </div>
      <p className={styles.previewNote} id="login-preview-note">Süper admin veya öğrenci test hesabınızla giriş yapın. Bu hesaplar yalnızca test kayıtları içindir.</p>
      <p className={styles.feedback} role="status" aria-live="polite">{message}</p>
    </form>
    <nav className={styles.help} aria-label="Hesap yardımı">
      <button type="button" className={styles.reset} onClick={() => showHelp("Şifre oluşturma, hesap sistemi bağlandığında kullanılabilecek.")}>Yeni Şifre Oluştur</button>
      <div>
        <button type="button" onClick={() => showHelp("E-posta sorgulama henüz etkin değil. Bu ekran üniversitenin REBİS hesabına bağlı değildir.")}>Öğrenci e-posta adresimi öğrenmek istiyorum</button>
        <button type="button" onClick={() => showHelp("Öğrenci numarası sorgulama henüz kullanıma açılmadı.")}>Öğrenci numaramı öğrenmek istiyorum</button>
      </div>
    </nav>
  </>;
}
