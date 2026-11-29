"use client";

import type { ComponentProps } from "react";

// The Navbar's mobile sheet (a native popover). Escape and focus return come from the browser. The popover is the
// full-screen scrim itself: a native ::backdrop lets the dismissing tap fall through to the link under it, so a tap on
// the scrim closes here instead. A followed link closes it too (an in-page `#anchor` would leave it covering the page).
export function NavbarSheet(props: ComponentProps<"div">) {
  return (
    <div
      {...props}
      onClick={(e) => {
        const sheet = e.currentTarget;
        if ((e.target === sheet || (e.target as Element).closest("a")) && sheet.matches(":popover-open")) sheet.hidePopover();
      }}
    />
  );
}
