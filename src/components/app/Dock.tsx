"use client";

// Dock of the dashboards and the editor: icons grow under the mouse.
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";
import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { focus } from "@/components/landing/ui";
import { cn } from "@/lib/utils";

const SIZE = 40;
const MAGNIFIED = 56;
const DISTANCE = 120;

export type DockItem = {
  label: string;
  icon: ReactNode;
  disabled?: boolean;
  /** Label beside the icon (hidden on a phone) instead of a tooltip. */
  wide?: boolean;
  /** Red outline and text (logout). */
  danger?: boolean;
  /** Anchor of a guide step (`data-guide`). */
  guide?: string;
  /** Count on the icon; `label` is read after the item's name. */
  badge?: { count: number; label: string };
} & (
  /** `hard`: a document navigation (the editor's links). */
  | { href: string; hard?: boolean; current?: boolean }
  /** `pressed`: a toggle. */
  | { onClick: () => void; pressed?: boolean }
  /** Server action. */
  | { action: () => Promise<void> }
);

function Item({ item, x, y, bar }: { item: DockItem; x: MotionValue<number>; y: MotionValue<number>; bar: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  const reduce = useReducedMotion();
  // Both axes: the dashboards' dock is a column, or a row on a phone.
  const distance = useTransform([x, y], ([px, py]: number[]) => {
    const box = ref.current?.getBoundingClientRect();
    return box && px !== Infinity ? Math.hypot(px - box.x - box.width / 2, py - box.y - box.height / 2) : DISTANCE;
  });
  const size = useSpring(useTransform(distance, [0, DISTANCE], [reduce ? SIZE : MAGNIFIED, SIZE]), { mass: 0.1, stiffness: 160, damping: 12 });

  const face = (
    <>
      <motion.span
        style={item.wide ? { height: size, minWidth: size } : { width: size, height: size }}
        className={cn("relative", bar && "max-sm:max-w-9", item.wide ? "sm:gap-2 sm:px-3 [&_svg]:size-5" : "[&_svg]:size-1/2", "flex shrink-0 items-center justify-center rounded-xl transition-colors", item.danger ? "border border-destructive bg-background text-destructive group-hover:border-destructive/70" : "bg-muted text-muted-foreground group-hover:text-foreground", "group-disabled:opacity-40 group-aria-pressed:bg-foreground group-aria-pressed:text-background group-aria-[current=page]:bg-cobalt group-aria-[current=page]:text-white")}
      >
        {item.icon}
        {item.badge && <span aria-hidden data-badge="" className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-cobalt px-1 text-[11px] font-semibold text-white ring-2 ring-background">{item.badge.count}</span>}
        {item.wide && <span aria-hidden className="text-xs font-medium first-letter:uppercase max-sm:hidden">{item.label}</span>}
      </motion.span>
      <span
        aria-hidden
        className={cn(
          "pointer-events-none leading-tight font-medium first-letter:uppercase",
          item.wide && "sm:hidden!",
          // Not in the bottom bar: its tooltip is a bg-foreground pill.
          !bar && item.danger && "text-destructive md:text-background",
          bar
            ? "absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 text-[11px] whitespace-nowrap rounded-full bg-foreground px-2.5 py-1 text-background group-hover:block group-focus-visible:block"
            : "mt-1 max-w-full text-center text-[10px] group-aria-[current=page]:text-cobalt md:absolute md:left-full md:z-10 md:mt-0 md:ml-3 md:hidden md:max-w-none md:text-[11px] md:whitespace-nowrap md:rounded-full md:bg-foreground md:px-2.5 md:py-1 md:text-background md:group-hover:block md:group-focus-visible:block md:group-aria-[current=page]:text-background",
        )}
      >
        {item.label}
      </span>
    </>
  );
  // aria-label: the tooltip is not rendered at rest.
  const button = cn("group relative flex cursor-pointer items-center rounded-xl disabled:pointer-events-none", !bar && "max-md:w-full max-md:flex-col", focus);
  return (
    <li ref={ref} className={cn("flex min-w-0", !bar && "max-md:flex-1")}>
      {"href" in item ? (
        item.hard ? (
          <a href={item.href} aria-label={item.label} className={button}>{face}</a>
        ) : (
          <Link href={item.href} aria-current={item.current ? "page" : undefined} aria-label={item.badge ? `${item.label}, ${item.badge.label}` : item.label} className={button}>{face}</Link>
        )
      ) : "action" in item ? (
        <form action={item.action} className="max-md:w-full"><button type="submit" aria-label={item.label} className={button}>{face}</button></form>
      ) : (
        <button type="button" aria-pressed={item.pressed} disabled={item.disabled} onClick={item.onClick} aria-label={item.label} data-guide={item.guide} className={button}>{face}</button>
      )}
    </li>
  );
}

/** `side`: left edge of a dashboard (a labelled bottom bar on a phone), or bottom of the editor. Null: a separator. */
export function Dock({ label, side, items }: { label: string; side: "left" | "bottom"; items: (DockItem | null)[] }) {
  const x = useMotionValue(Infinity);
  const y = useMotionValue(Infinity);
  const bar = side === "bottom";
  return (
    <nav
      aria-label={label}
      data-dock=""
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        x.set(e.clientX);
        y.set(e.clientY);
      }}
      onPointerLeave={() => {
        x.set(Infinity);
        y.set(Infinity);
      }}
      className={cn(
        "border border-foreground/15 bg-background shadow-[0_1px_2px_rgb(0_0_0/0.06),0_10px_24px_-12px_rgb(0_0_0/0.3)]",
        bar
          ? "pointer-events-auto h-14 max-w-full rounded-2xl px-1 sm:px-2"
          : "fixed inset-x-0 bottom-0 z-20 rounded-t-3xl px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:inset-x-auto md:top-1/2 md:bottom-auto md:left-3 md:w-15 md:-translate-y-1/2 md:rounded-2xl md:p-2",
      )}
    >
      <ul className={cn("flex", bar ? "h-full items-end gap-0.5 pb-2 sm:gap-1.5" : "items-start justify-around gap-1 md:flex-col md:gap-2")}>
        {items.map((item, i) =>
          item ? <Item key={item.label} {...{ item, x, y, bar }} /> : <li key={i} aria-hidden className="mx-0.5 h-10 w-px shrink-0 bg-foreground/15 max-sm:hidden" />,
        )}
      </ul>
    </nav>
  );
}
