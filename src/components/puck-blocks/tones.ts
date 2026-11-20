// Shared section color variants, mapped to theme tokens so global site theming applies.
export const TONES = {
  default: { section: "bg-background text-foreground", muted: "text-muted-foreground", card: "bg-card text-card-foreground border-border" },
  muted: { section: "bg-muted text-foreground", muted: "text-muted-foreground", card: "bg-background text-foreground border-border" },
  primary: { section: "bg-primary text-primary-foreground", muted: "text-primary-foreground/80", card: "bg-primary-foreground/10 border-primary-foreground/20" },
} as const;

export type Tone = keyof typeof TONES;

export const toneField = {
  type: "select" as const,
  label: "Color",
  options: [
    { label: "Default", value: "default" },
    { label: "Muted", value: "muted" },
    { label: "Brand", value: "primary" },
  ],
};
