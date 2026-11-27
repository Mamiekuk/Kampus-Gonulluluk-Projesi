"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";

export function SignOutButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function signOut() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/oturum", { cache: "no-store" });
      if (!response.ok) throw new Error("Oturum doğrulanamadı.");
      const session = await response.json() as { authenticated: boolean; isTest?: boolean };
      if (!session.authenticated) {
        window.location.replace("/");
        return;
      }
      if (session.isTest) {
        const result = await fetch("/api/hesap/cikis", { method: "POST" });
        if (!result.ok) throw new Error("Çıkış tamamlanamadı.");
        window.location.replace("/");
        return;
      }
      window.location.assign("/signout-with-chatgpt?return_to=%2F");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Çıkış tamamlanamadı.");
      setBusy(false);
    }
  }

  return <div className="account-sign-out-wrap">
    <button className="account-sign-out secondary-button" type="button" disabled={busy} onClick={() => void signOut()}>
      <LogOut aria-hidden="true" size={17} />{busy ? "Çıkış yapılıyor…" : "Çıkış yap"}
    </button>
    {error && <p className="account-sign-out-error" role="alert">{error}</p>}
  </div>;
}
