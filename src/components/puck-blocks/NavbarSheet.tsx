"use client";

import { useEffect, useRef, type ComponentProps } from "react";

// The Navbar's mobile sheet (a native popover). Escape and focus return come from the browser. The popover is the
// full-screen scrim itself: a native ::backdrop lets the dismissing tap fall through to the link under it, so a tap on
// the scrim closes here instead. A followed link closes it too (an in-page `#anchor` would leave it covering the page).
// In the editor links go nowhere, and Puck picks the block of any click it hears: the burger, « Fermer » and the scrim
// keep theirs (native listener: Puck's own hears the click before React does). A pick closes it (SelectionFrame.tsx).
export function NavbarSheet({ editing, ...props }: ComponentProps<"div"> & { editing?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = editing && ref.current?.parentElement;
    if (!bar) return;
    const keep = (e: Event) => {
      const el = e.target as Element;
      if (el.closest(".site-burger") || el === ref.current) e.stopPropagation();
      if (el === ref.current) ref.current.hidePopover();
    };
    bar.addEventListener("click", keep);
    return () => bar.removeEventListener("click", keep);
  }, [editing]);
  return (
    <div
      ref={ref}
      {...props}
      onClick={(e) => {
        const sheet = e.currentTarget;
        if (!editing && (e.target === sheet || (e.target as Element).closest("a")) && sheet.matches(":popover-open")) sheet.hidePopover();
      }}
    />
  );
}
