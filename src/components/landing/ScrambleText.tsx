"use client";

/**
 * Text whose letters can be scrambled by a scroll-driven scene: the real text stays in the DOM (SSR, screen readers,
 * layout) and is only made transparent while an aria-hidden copy on top shows the scrambled frame (setSc).
 */
export function Sc({ text, inline, className }: { text: string; inline?: boolean; className?: string }) {
  return (
    <span data-sc className={`relative ${inline ? "inline-block" : "block"} ${className ?? ""}`}>
      <span>{text}</span>
      {/* inline: one line, so a wider scrambled frame never wraps under the real text; clipped to the real text's box
          either way, so a frame that wraps further never lands on the line below */}
      <span data-fake aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${inline ? "whitespace-pre" : "whitespace-pre-wrap"}`} />
    </span>
  );
}

/** Real text of an Sc element. */
export const scText = (el: Element) => el.firstElementChild?.textContent ?? "";

/** Shows `frame` over the real text of an Sc element (null = the real text). Touches the DOM only on change. */
export function setSc(el: Element, frame: string | null) {
  const real = el.firstElementChild as HTMLElement | null, fake = el.lastElementChild as HTMLElement | null;
  if (!real || !fake) return;
  const v = frame ?? "";
  if (fake.textContent !== v) fake.textContent = v;
  const o = frame === null ? "" : "0";
  if (real.style.opacity !== o) real.style.opacity = o;
}

const carets = new WeakMap<Element, { el: HTMLElement; blink: Animation }>();

/**
 * Shows the first letters of an Sc text as typed (typeText) with a thin 2 px caret after them. The caret stays solid
 * while letters come and blinks while they pause (its blink restarts at every new letter).
 */
export function setType(el: Element, typed: string) {
  setSc(el, typed);
  const fake = el.lastElementChild;
  if (!fake) return;
  let c = carets.get(el);
  if (!c) {
    const span = Object.assign(document.createElement("span"), { className: "ml-px inline-block h-[0.85em] w-0.5 translate-y-[0.1em] bg-current" });
    c = { el: span, blink: span.animate([{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0, offset: 0.5 }, { opacity: 0 }], { duration: 1000, iterations: Infinity }) };
    carets.set(el, c);
  }
  if (c.el.parentNode !== fake) {
    fake.append(c.el); // setSc replaced the text (and dropped the caret): a new letter
    c.blink.currentTime = 0;
  }
}
