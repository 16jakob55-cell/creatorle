import type { ComponentChildren } from "preact";
import { useEffect, useRef } from "preact/hooks";

// Fenster als Bottom-Sheet (Handy) bzw. zentriert (Desktop). Schließt per ✕, Escape oder Klick daneben.
export default function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ComponentChildren }) {
  const panel = useRef<HTMLElement>(null);

  useEffect(() => {
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div class="backdrop" onClick={onClose}>
      <section ref={panel} class="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} onClick={(e) => e.stopPropagation()}>
        <header class="sheet-head">
          <h2>{title}</h2>
          <button class="icon" onClick={onClose} aria-label="Schließen">✕</button>
        </header>
        {children}
      </section>
    </div>
  );
}
