"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { StudentLoginForm } from "@/components/student-login-form";
import { usePreferences } from "@/components/ui-preferences";

export function SiteLoginModal({ open, onClose, returnTo = "/profil" }: { open: boolean; onClose: () => void; returnTo?: string }) {
  const { locale } = usePreferences();
  const dialogRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), summary, input:not([disabled])',
      )).filter((element) => element.getClientRects().length > 0);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      if (previousFocus?.isConnected && previousFocus.getClientRects().length > 0) previousFocus.focus();
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;
  const en = locale === "en";

  return createPortal(
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section ref={dialogRef} className="application-modal site-login-modal" role="dialog" aria-modal="true" aria-labelledby="site-login-title">
        <button ref={closeRef} className="modal-close" type="button" aria-label={en ? "Close sign-in window" : "Giriş penceresini kapat"} onClick={onClose}>
          <X aria-hidden="true" size={20} />
        </button>
        <div className="volunteer-login">
          <p className="eyebrow">{en ? "Your account" : "Hesabın"}</p>
          <h2 id="site-login-title">{en ? "Sign in" : "Giriş yap"}</h2>
          <p>{en ? "Sign in to apply for events and follow your participation records." : "Etkinliklere başvurmak ve katılım kayıtlarını takip etmek için giriş yap."}</p>
          <a className="primary-button modal-submit" href={`/signin-with-chatgpt?return_to=${encodeURIComponent(returnTo)}`} target="_top">
            {en ? "Sign in with your account" : "Öğrenci hesabıyla giriş yap"}
          </a>
          <details className="volunteer-test-login">
            <summary>{en ? "Sign in with a test account" : "Test hesabıyla giriş"}</summary>
            <p>{en ? "Test accounts only create separate test records." : "Test hesapları yalnızca ayrı test kayıtları oluşturur."}</p>
            <StudentLoginForm />
          </details>
        </div>
      </section>
    </div>,
    document.body,
  );
}
