import { focus } from "@/components/landing/ui";
import { cn } from "@/lib/utils";

// Visual system of the dashboards, the editor's page bar and the auth pages. Not the landing's `chip` / `btnDark`: their
// `wipe` fill is a square face.
const pill = `relative z-10 inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full font-medium whitespace-nowrap transition duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100 ${focus} focus-visible:outline-foreground`;
const action = cn(pill, "h-10 px-3 sm:px-3.5 text-[13px]");
export const pillPrimary = cn(action, "bg-foreground text-background hover:bg-foreground/85");
export const pillOutline = cn(action, "border border-foreground/20 bg-background hover:border-foreground/40 hover:bg-foreground/[0.04]");
/** Logout: red text and outline, no fill. */
export const pillDanger = cn(action, "border border-destructive bg-background text-destructive hover:border-destructive/70 hover:underline");
export const pillSecondary = cn(action, "bg-foreground/[0.07] hover:bg-foreground/[0.12]");
/** The editor's one main action. */
export const pillAccent = cn(action, "bg-cobalt px-4.5 text-white shadow-[0_1px_2px_rgb(0_0_0/0.12),0_6px_16px_-6px_var(--accent-cobalt)] hover:bg-cobalt/85 aria-disabled:pointer-events-none aria-disabled:opacity-70");
/** Filter toggle: filled while `aria-pressed`. */
export const pillFilter = cn(pill, "h-9 bg-foreground/[0.06] px-3.5 text-[13px] hover:bg-foreground/[0.11] aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground/85");
/** Small link or button inside a card. */
export const pillLink = cn(pill, "h-8 bg-foreground/[0.06] px-3 text-xs hover:bg-foreground/[0.12]");
/** Read-only tag. */
export const microPill = "inline-flex max-w-full items-center rounded-full bg-foreground/[0.06] px-2.5 py-1 text-xs leading-none text-foreground/75";

/** Segmented control: one choice out of a few. Its radius is a full one on a single row, and still holds when it wraps. */
export const segments = "flex w-fit max-w-full flex-wrap gap-0.5 rounded-[1.375rem] bg-foreground/[0.06] p-1";
/** One choice, without its highlight: PageSwitch slides its own. */
export const segment = cn(pill, "h-9 px-3.5 text-[13px] text-foreground/70 hover:text-foreground aria-[current=page]:text-foreground aria-pressed:text-foreground");
export const segmentState = cn(segment, "aria-[current=page]:bg-background aria-[current=page]:shadow-sm aria-pressed:bg-background aria-pressed:shadow-sm");

/** Bento surface. Add its own padding. */
export const card = "rounded-[1.75rem] bg-background shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_16px_40px_-20px_rgb(0_0_0/0.2)]";
/** Title of a card or of a group of cards. */
export const cardTitle = "text-lg font-semibold tracking-tight break-words";
