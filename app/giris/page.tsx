import Image from "next/image";
import Link from "next/link";
import { StudentLoginForm } from "@/components/student-login-form";
import styles from "./login.module.css";

export const metadata = { title: "Test Hesabı Girişi" };

export default function TestLoginPage() {
  return (
    <main className={styles.page}>
      <div className={styles.shade} aria-hidden="true" />
      <div className={styles.layout}>
        <div className={styles.identity}>
          <div className={styles.identityFrame}>
            <Image className={styles.logo} src="/rteu-logo-vertical-white.svg" alt="Recep Tayyip Erdoğan Üniversitesi" width={164} height={164} />
            <p className={styles.motto}>BİLGİ<br />VE DEĞER<br />ÜRETEN<br />ÜNİVERSİTE</p>
          </div>
          <p className={styles.copyright}>© 2026 Kampüs Gönüllülük</p>
        </div>
        <div className={styles.entry}>
          <div className={styles.heading}>
            <h1><span>Kampüs</span><strong>Gönüllülük</strong></h1>
            <p>TEST HESABI GİRİŞİ</p>
          </div>
          <StudentLoginForm />
          <p style={{ textAlign: "right", marginTop: 28 }}><Link href="/" style={{ color: "white" }}>Siteye geri dön</Link></p>
        </div>
      </div>
    </main>
  );
}
