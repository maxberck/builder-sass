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
};
