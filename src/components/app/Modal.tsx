"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

/** Open while mounted. `onClose` also runs on Escape. */
export function Modal({ title, closeLabel = "Fermer", onClose, children }: { title: string; closeLabel?: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="dialog-title"
      className="m-auto w-[min(36rem,calc(100vw-2rem))] border border-foreground bg-background p-0 text-foreground backdrop:bg-black/60"
    >
      <div className="space-y-6 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id="dialog-title" className="min-w-0 text-xl font-bold tracking-tight text-cobalt break-words">{title}</h2>
          <Button size="sm" variant="outline" onClick={() => ref.current?.close()}>{closeLabel}</Button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
