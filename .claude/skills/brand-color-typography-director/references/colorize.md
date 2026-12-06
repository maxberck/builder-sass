# Colour strategy (OKLCH, roles, contrast)

Adapted from `impeccable` `reference/colorize.md` (pbakaus/impeccable, Apache-2.0). Read it at steps 3–5 of `brand-color-typography-director`, or for the colour decision of `saas-landing-director`. `themes.test.ts` wins on any conflict (it enforces tinted surfaces and the WCAG pairs).

## Visitor mode
- **Persuade / Experience** (restaurant homes, landings): colour may carry the voice and own large regions when the world calls for it.
- **Operate / Read** (dashboards, editor): colour encodes action, selection, status and wayfinding; rarity is what gives an accent force.

## Choose a strategy before any hex
Name the emotional temperature, the dominant relationship, the contrast range and the dose. Restrained or immersive are both valid; the brief decides, not a fixed percentage.

Build roles, not a bag of swatches:
- canvas and elevated surfaces;
- primary and secondary text;
- action, focus, selection;
- borders and separators;
- success, warning, error, information (and data scales when needed).

Hue comes from the product's meaning or something real in the place, never from a category association.

## Apply at system scale
- Let the strongest colour own a deliberate region or role rather than scattering small accents.
- Keep the primary action easy to find: do not spend its colour on decoration.
- Neutral grey is valid when it serves the world; tint neutrals only when the brand hue really creates cohesion.
- On coloured surfaces, derive secondary text from the surface or foreground hue.
- Information carried by colour also needs text, shape, icon or position.
- Dark mode: design surface elevation and contrast explicitly; never invert the light theme mechanically.
- Theme changes remap semantic tokens (`--primary`, `--muted`…), not raw values in blocks.

## OKLCH ramps
For a new palette prefer `oklch(L C H)`: lightness and chroma move predictably. Vary lightness along a ramp and reduce chroma near white and black (around `C = 0.01` for near-neutrals); high chroma at extreme lightness only looks uniform in the maths. Prefer explicit opaque colours over chains of translucent overlays, whose contrast changes with whatever sits underneath.

## Contrast
| Content | WCAG AA minimum |
|---|---|
| body text | 4.5:1 |
| large text | 3:1 |
| controls, icons, focus indicators | 3:1 |

Check hover/focus states, overlays, text on photos, disabled content and both themes; simulate common colour-vision deficiencies.

## Verify
- Every colour has a stable role or a named atmospheric purpose.
- Attention lands on the intended action or content.
- The palette holds in dense, empty, error and interactive states.
- The result is recognisably this place, not a generic "colourful" treatment.
