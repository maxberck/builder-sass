# 0-Blur Translation Matrix — Repository Gate Compliance

`variants.test.ts` strictly bans `backdrop-filter`, `filter: blur()`, blurred `box-shadow`, and decorative glass. Every block must also degrade cleanly when root `ornaments: "none"` is active. Use this table whenever a brief requests one of these six styles:

| Requested Style | Banned Trope (NEVER) | Approved 0-Blur Puck Translation (INSTEAD) | Fallback Native Style (if brief allows) |
|---|---|---|---|
| Aurora | Blurred glowing blobs, `filter: blur()`, neon halos | Layered curved SVG color bands with crisp edges (`data-ornament`) or smooth unblurred linear color-field sections (`Foudres` / `field`) on arctic midnight ground (`#01141f` + `#58c69b` + `#a495f0`) | Ethereal (`haze`, `Spectrum`) |
| Glassmorphism | `backdrop-filter: blur()`, frosted translucent cards | Crisp layered opaque/near-opaque panels (`bg-card`, subtle tonal step from `bg-background`) with a 1px specular border (`border-foreground/15` + 1px light inner top rule via `shadow-[inset_0_1px_0_0_var(--background)]`, 0-blur) | Apple / Soft UI (`utility`, `shelf`) |
| Neo Frutiger Aero | Glossy glass buttons, heavy lens flares, bokeh behind text | Sky/water/chlorophyll OKLCH palette (`#ddeff4` / `#00627e` / `#357339`), humanist sans-serif typography, smooth rounded Bento compartments (radius: 0.75rem–1rem), crisp 1px top highlight line, ultra-sharp macro food photography (citrus, herbs, water droplets) | Bento Box + Soft Utility |
| Synthwave | Glowing neon `box-shadow` / `text-shadow`, busy 3D grids behind copy | Obsidian violet ground (`#0d0a1d`), double parallel crisp 1px border + 2px offset outline in magenta/cyan (`#f050b7` / `#1ad1d1`), fine 1px SVG horizon rule (`data-ornament`) | Futurism (`velocity`) or Direct Flash |
| Cybercore | Glitch text distortion, glowing scanlines | Chamfered `clip-path` corners, 1px orthogonal grids, mono telemetry codes (F-01, M01), crisp high-contrast APCA >= 90 tokens | Utilitarian (`Specs`, `Micrographics`) |
| Vaporwave | VHS blur, unreadable pastel-on-pastel, drawn Greek bust statues | Pale porcelain-pink ground (`#f5e5f3`) + deep indigo ink (`#1d1547`), retro 90s window chrome built from crisp 1px bevel borders + 3px 3px 0 hard 0-blur shadow, real high-contrast photography | Retro / Kitsch (`souvenir`) or Pixel Art |

When a brief requests a blocked style, explicitly choose either its approved 0-blur translation or the named fallback. Never implement the banned trope and never claim the style is fully native if its defining effects are prohibited.
