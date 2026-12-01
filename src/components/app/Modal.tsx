"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { pillSecondary } from "@/components/ui/pills";

/** Open while mounted. `onClose` also runs on Escape. */
export function Modal({ title, closeLabel = "Fermer", onClose, children }: { title: string; closeLabel?: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="dialog-title"
      className="m-auto w-[min(36rem,calc(100vw-2rem))] rounded-[1.75rem] bg-background p-0 shadow-[0_32px_64px_-24px_rgb(0_0_0/0.4)] text-foreground backdrop:bg-black/60"
    >
      <div className="space-y-6 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id="dialog-title" className="min-w-0 text-xl font-semibold tracking-tight break-words">{title}</h2>
          <button type="button" className={pillSecondary} onClick={() => ref.current?.close()}>{closeLabel}</button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
