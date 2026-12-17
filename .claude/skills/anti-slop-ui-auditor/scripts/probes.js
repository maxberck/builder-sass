// Probes for Playwright `browser_evaluate` (SKILL.md cites each by name): paste one function.
export const probes = {
  // §2, scrolled to the bottom
  rendered: () => ({
    overflow: document.documentElement.scrollWidth > innerWidth,
    brokenImages: [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src),
    noAlt: [...document.images].filter(i => !i.hasAttribute('alt')).length,
  }),
  // §2, home at 390x844: every value <= 844
  firstScreen: () => ({ h1: document.querySelector('h1').getBoundingClientRect().bottom, cta: document.querySelector('.motion-cta')?.getBoundingClientRect().bottom, img: document.querySelector('section img')?.getBoundingClientRect().top }),
  // §2e, with root ornaments "none"
  drawings: () => [...document.querySelectorAll('.site-theme > section, .site-theme > footer')].flatMap(e => [
    ...[...e.querySelectorAll('svg')].filter(v => !v.closest('a,button,[role=img],[data-mark]') && !v.classList.contains('lucide') && v.getBoundingClientRect().width),
    ...[...e.querySelectorAll('[aria-hidden]')].filter(x => { const c = getComputedStyle(x), r = x.getBoundingClientRect(); return r.width > 14 && r.height > 8 && !x.textContent.trim() && !x.querySelector('img') && (c.clipPath !== 'none' && !/inset/.test(c.clipPath) || c.borderRadius !== '0px' || /gradient/.test(c.backgroundImage) && !/to top, rgba\(0, 0, 0/.test(c.backgroundImage) || c.rotate !== 'none'); }),
  ]),
  // §4: equal-box grids (3+ siblings, same width, all bordered or filled)
  equalBoxes: () => [...document.querySelectorAll('.site-theme section')].filter(s => [...s.querySelectorAll('*')].some(g => {
    const k = [...g.children]; if (k.length < 3) return false;
    const w = k.map(c => Math.round(c.getBoundingClientRect().width));
    return new Set(w).size === 1 && w[0] < innerWidth / 2 && k.every(c => { const cs = getComputedStyle(c); return cs.borderStyle !== 'none' && cs.borderWidth !== '0px' || cs.backgroundColor !== getComputedStyle(s).backgroundColor; });
  })).length,
  // §5, under reducedMotion "reduce": 0
  reducedMotion: () => [...document.querySelectorAll('.site-theme section')].filter(s => { const c = getComputedStyle(s); return c.opacity !== '1' || c.transform !== 'none'; }).length,
  // §2, names the culprits of an overflow
  overflowing: () => [...document.querySelectorAll('.site-theme *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1).map(e => e.outerHTML.slice(0, 120)),
  // §2, text cut by a fixed-height box (`.sr-only` lines are 1 px by design)
  clipped: () => [...document.querySelectorAll('.site-theme p:not(.sr-only), .site-theme h3')].filter(e => e.scrollHeight > e.clientHeight + 1).map(e => e.textContent.slice(0, 60)),

  // §8: Automated APCA 0.98G-4g check (handles Tailwind v4 oklab/oklch via 1x1 canvas)
  apcaAudit: () => {
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const toRgb = (cssColor) => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = cssColor;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      return { r, g, b, a: a / 255 };
    };
    // Composite translucent element/ancestor backgrounds over the first opaque ancestor.
    // Collect from the text element outward, then composite outer -> inner.
    const resolveCompositedBg = (el) => {
      const translucentLayers = [];
      let base = { r: 255, g: 255, b: 255 };
      let node = el;
      while (node && node.nodeType === 1) {
        const bg = toRgb(getComputedStyle(node).backgroundColor);
        if (bg.a >= 0.999) {
          base = { r: bg.r, g: bg.g, b: bg.b };
          break;
        }
        if (bg.a > 0) translucentLayers.push(bg);
        node = node.parentElement;
      }
      return translucentLayers.reduceRight((back, front) => ({
        r: front.r * front.a + back.r * (1 - front.a),
        g: front.g * front.a + back.g * (1 - front.a),
        b: front.b * front.a + back.b * (1 - front.a),
        a: 1,
      }), { ...base, a: 1 });
    };
    const apcaLc = (txt, bg) => {
      const sY = ({ r, g, b }) => {
        const y = 0.2126729 * (r / 255) ** 2.4 + 0.7151522 * (g / 255) ** 2.4 + 0.0721750 * (b / 255) ** 2.4;
        return y >= 0.022 ? y : y + (0.022 - y) ** 1.414;
      };
      const yt = sY(txt), yb = sY(bg);
      if (Math.abs(yb - yt) < 0.0005) return 0;
      if (yb > yt) {
        const s = (yb ** 0.56 - yt ** 0.57) * 1.14;
        return s < 0.1 ? 0 : (s - 0.027) * 100;
      }
      const s = (yb ** 0.65 - yt ** 0.62) * 1.14;
      return s > -0.1 ? 0 : (s + 0.027) * 100;
    };
    const fails = [];
    for (const el of document.querySelectorAll('.site-theme h1, .site-theme h2, .site-theme h3, .site-theme p, .site-theme a, .site-theme button, .site-theme li')) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || !el.textContent.trim()) continue;
      const cs = getComputedStyle(el);
      const size = parseFloat(cs.fontSize);
      const weight = parseInt(cs.fontWeight, 10) || 400;
      const lc = Math.abs(apcaLc(toRgb(cs.color), resolveCompositedBg(el)));
      const minLc = (size >= 36 || (size >= 24 && weight >= 700)) ? 45 : (size >= 24 ? 60 : 75);
      if (lc < minLc) fails.push({ tag: el.tagName, size, weight, lc: +lc.toFixed(1), minLc, text: el.textContent.trim().slice(0, 40) });
    }
    return fails.slice(0, 20);
  },

  // §8: Verifiable DOM/CSS markers for the declared UX Planet style
  styleFidelity: (declaredStyle = '') => {
    const s = declaredStyle.toLowerCase();
    const root = document.querySelector('.site-theme') || document.body;
    const all = [...root.querySelectorAll('*')];
    const hasBlurOrGlass = all.some((e) => {
      const c = getComputedStyle(e);
      return (c.backdropFilter && c.backdropFilter !== 'none') || /blur\(/.test(c.filter || '');
    });
    const hasHardBorders = all.some((e) => parseFloat(getComputedStyle(e).borderTopWidth) >= 2);
    // Chromium serializes computed shadows with the color first:
    // "rgb(...) 4px 4px 0px 0px". Parse lengths independently of color order.
    const parseBoxShadows = (boxShadow) => {
      if (!boxShadow || boxShadow === 'none') return [];
      const layers = boxShadow.split(/,(?![^()]*\))/);
      const parsed = [];
      for (const layer of layers) {
        const inset = /\binset\b/.test(layer);
        const stripped = layer.replace(/[a-zA-Z]+\([^)]*\)|#[0-9a-fA-F]+/g, ' ');
        const nums = [...stripped.matchAll(/-?\d+(?:\.\d+)?(?=px)/g)].map((m) => parseFloat(m[0]));
        if (nums.length >= 2) {
          parsed.push({
            ox: nums[0],
            oy: nums[1],
            blur: nums[2] ?? 0,
            spread: nums[3] ?? 0,
            inset,
          });
        }
      }
      return parsed;
    };
    const isZeroBlurOffsetShadow = (boxShadow) => parseBoxShadows(boxShadow).some(
      (shadow) => !shadow.inset && shadow.blur === 0 &&
        (Math.abs(shadow.ox) >= 2 || Math.abs(shadow.oy) >= 2)
    );
    const hasBlurredShadow = all.some((e) => parseBoxShadows(getComputedStyle(e).boxShadow).some((shadow) => shadow.blur > 0));
    const hasZeroBlurOffsetShadow = all.some((e) => isZeroBlurOffsetShadow(getComputedStyle(e).boxShadow));
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = getComputedStyle(root).backgroundColor;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    const bgLum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    const h1Size = parseFloat(getComputedStyle(document.querySelector('.site-theme h1') || root).fontSize);
    const issues = [];
    if (hasBlurOrGlass) issues.push('forbidden blur/backdrop-filter detected');
    if (s.includes('neo-brutal') && (!hasHardBorders || !hasZeroBlurOffsetShadow)) issues.push('Neo-Brutalism requires >=2px borders and 0-blur offset shadows');
    if ((s.includes('tenebrism') || s.includes('dark magic') || s.includes('synthwave') || s.includes('mystical western')) && bgLum > 0.25) issues.push(`${declaredStyle} requires dark ground (lum <= 0.25, got ${bgLum.toFixed(2)})`);
    if ((s.includes('light academia') || s.includes('coquette') || s.includes('cottagecore')) && bgLum < 0.75) issues.push(`${declaredStyle} requires light tinted ground (lum >= 0.75, got ${bgLum.toFixed(2)})`);
    if (s.includes('luxury typography') && h1Size < 40) issues.push(`Luxury Typography display h1 should be >= 40px (got ${h1Size}px)`);
    return { declaredStyle, bgLum: +bgLum.toFixed(2), h1Size, hasHardBorders, hasZeroBlurOffsetShadow, hasBlurredShadow, issues };
  },
};
