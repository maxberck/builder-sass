# Craft floor and AI-default looks

Adapted from `impeccable` `reference/craft-floor.md` (pbakaus/impeccable, Apache-2.0), plus the repo's own list of AI-default looks. Read it once the direction is settled (after the PaletteSpec, or after Passe 1 of `saas-landing-director`), and again when auditing.

**Precedence.** A brief can earn any "refuse" item below. The repo gates win over this file: in Puck blocks, `variants.test.ts` requires 0-blur shadows (a hard offset or a 1px ring is the house depth) and bans blur filters and glass, so the impeccable advice to "reach for blur and backdrop-filter in motion" and its ban on hard offset shadows do not apply to restaurant sites.

## Verify on the built result
- **Contrast:** body and placeholder text ≥ 4.5:1, large text ≥ 3:1, focus rings and controls ≥ 3:1. On a coloured surface, tint secondary text from that hue or from the foreground rather than a neutral grey.
- **Spacing:** tight groups, generous separation, more space above a heading than below it (read the computed values).
- **Type:** body measure 65–75ch, display at most 6rem, tracking no tighter than -0.04em (-0.02 to -0.03em reads better), balanced headings, clear scale and weight steps. Run the real copy at every breakpoint.
- **Motion:** one authored moment rather than the same entrance on every section; ease-out from an already-visible default; everything non-essential off under `prefers-reduced-motion: reduce`.
- **States:** hover, disabled, loading, error, empty, plus visible keyboard focus and responsive composition from 390 to 1440.
- **Browser surfaces:** theme `::selection`, `caret-color`, scrollbars, focus rings, `text-underline-offset` and `tabular-nums` from the palette. Default browser chrome is the cheapest tell that a page was assembled rather than designed.
- **Copy:** the place's own language; controls name their action, errors name the problem and the fix.
- **Coverage:** every brief requirement is present and findable within seconds.

## Refuse unless the brief earns it
Page scaffolds:
- Same-size cards of icon + heading + text as the page structure; nested cards.
- The hero-metric template (big number, small label, supporting stats).
- A kicker/eyebrow above a heading as a category label. In restaurant blocks that have an `eyebrow` field, it carries a checkable fact (an hour, a date, a place) or stays empty.
- Section numbers 01 / 02 / 03 unless the sequence itself is information.
- A modal for a task that needs no interruption.

Surface habits:
- Gradient text; glass and blur as decoration; a coloured side stripe > 1px on cards or callouts.
- Sparklines, progress rings or soft rounded rectangles standing in for content.
- Monospace as a "technical" costume rather than for code, data or measurements.
- A system display face (Impact, Arial Black) as the display voice: use a face from `src/app/fonts.ts`.
- Emoji or Unicode glyphs standing in for icons.
- Light or dark picked by category: pick it from the use scene (who, where, under what light).

## The five AI-default looks
These are what a model produces when nobody decided. Name the nearest one in the spec and say how the site differs from it; a brief can earn one on purpose, never by drift.
1. **Cream & terracotta:** cream paper, terracotta or rust accent, a soft serif. (Already the crowded "red-on-paper" family in `themes.test.ts`.)
2. **Dark acid / vermilion:** near-black field, one acid-green or vermilion accent, condensed grotesque, all-caps.
3. **Broadsheet journal:** masthead, dateline, ruled newspaper columns, editorial serif, used as a default "premium" look.
4. **Uniform SaaS-card kit:** every section a row of equal rounded cards with icon, title and two lines of text.
5. **Generic chrome:** capitalised tracked eyebrows over every heading, middle dots (` · `) as decorative separators, an arrow glued to every button label (`Réserver →`), pill badges.

The floor holds the mechanics; it never picks the direction. With every check green, spend the page on the committed world.
