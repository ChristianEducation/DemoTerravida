"use client";

import { useEffect, useState } from "react";

const SESSION_KEY = "terravida-intro-seen";

export function IntroModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (!window.sessionStorage.getItem(SESSION_KEY)) setOpen(true);
    } catch {
      // sessionStorage no disponible; no bloquear la demo.
    }
  }, []);

  const close = () => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore
    }
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-[color:var(--ink)]/50 p-4" role="dialog" aria-modal="true" aria-labelledby="intro-title">
      <div className="page-enter w-full max-w-md rounded-2xl bg-[var(--paper)] p-6 shadow-[var(--shadow-lg)] sm:p-7">
        <h2 id="intro-title" className="display-font mb-3 text-xl font-bold">Demo referencial TerraVida</h2>
        <p className="mb-3 text-sm leading-relaxed text-[var(--muted)]">
          Esta demo fue preparada especialmente para TerraVida con el objetivo de mostrar una posible forma de digitalizar y simplificar la operación del casino.
        </p>
        <p className="mb-3 text-sm leading-relaxed text-[var(--muted)]">
          Todo lo que verás a continuación es una propuesta referencial. Los datos, precios, menús y funcionalidades son ejemplos pensados para visualizar cómo podría funcionar una plataforma adaptada a su realidad.
        </p>
        <p className="mb-5 text-sm leading-relaxed text-[var(--muted)]">
          La versión definitiva se ajustaría en conjunto según las necesidades y forma de trabajo de TerraVida.
        </p>
        <button type="button" className="btn-primary w-full" onClick={close}>Ver demo</button>
      </div>
    </div>
  );
}
