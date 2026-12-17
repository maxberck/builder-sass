/**
 * Builds the landing intro hands (public/intro/hand-left.png, hand-right.png): white Bayer dots on transparent,
 * one PNG pixel per dot, drawn scaled up with smoothing off by src/components/landing/Intro.tsx.
 *
 * Source: Michelangelo, "The Creation of Adam" (c. 1512), public domain.
 * https://commons.wikimedia.org/wiki/File:Michelangelo_-_Creation_of_Adam_(cropped).jpg (3524×1599)
 * Not committed: download it, then  npx tsx scripts/intro-hands.ts <path-to-jpg>
 */
import sharp from "sharp";
import { lit } from "../src/components/landing/pixel";

// Crops on the 3524 px wide source, and the dot grid: one dot per DOT source pixels.
const DOT = 3.2;
const CROPS = {
  left: { left: 560, top: 590, width: 790, height: 240 }, // Adam: forearm to the drooping fingertip
  right: { left: 1335, top: 590, width: 420, height: 240 }, // God: pointing index to mid-forearm, before the sleeve
};

/** Zeroes the specks of `mask`: regions (> 0.15, 4-connected) smaller than `min` dots. */
function dropSpecks(mask: Float32Array, w: number, h: number, min = 12) {
  const label = new Int32Array(w * h);
  const small: number[] = [0];
  let n = 0;
  for (let s = 0; s < w * h; s++) {
    if (label[s] || mask[s] <= 0.15) continue;
    const stack = [s];
    label[s] = ++n;
    let size = 0;
    while (stack.length) {
      const i = stack.pop()!, x = i % w;
      size++;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w])
        if (j >= 0 && j < w * h && !label[j] && mask[j] > 0.15) { label[j] = n; stack.push(j); }
    }
    if (size < min) small.push(n);
  }
  const drop = new Set(small);
  for (let i = 0; i < w * h; i++) if (drop.has(label[i])) mask[i] = 0;
}

async function build(src: string, side: keyof typeof CROPS) {
  const c = CROPS[side];
  const w = Math.round(c.width / DOT), h = Math.round(c.height / DOT);
  const { data } = await sharp(src).extract(c).resize(w, h, { kernel: "lanczos3" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  // Skin vs plaster/sky: skin is much warmer (red well above blue). Soft mask so the contour thins out like the ref.
  const mask = new Float32Array(w * h), lum = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    mask[i] = Math.min(1, Math.max(0, (r - b - 45) / 20)) * Math.min(1, Math.max(0, (r - g - 18) / 10)) * (r - g < 85 ? 1 : 0); // warm and reddish = skin; r - g < 85 drops the red cloak
    lum[i] = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
  }
  dropSpecks(mask, w, h);
  // A cherub under God's forearm and the cloak above it share the skin colour: blank those corners (fractions of the crop).
  if (side === "right")
    for (let y = 0; y < h; y++)
      for (let x = Math.round(w * 0.78); x < w; x++) if (y > h * 0.55 || (y < h * 0.2 && x > w * 0.85)) mask[y * w + x] = 0;
  const out = Buffer.alloc(w * h * 2); // grey + alpha
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      // Average the mask over a 3×3 neighbourhood: edges get fewer dots.
      let m = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) m += mask[Math.min(h - 1, Math.max(0, y + dy)) * w + Math.min(w - 1, Math.max(0, x + dx))];
      m /= 9;
      const tone = Math.min(1, Math.max(0, (lum[i] - 0.33) / 0.45)) ** 1.1; // contrast: shadows go sparse, light goes solid
      const on = m > 0.15 && lit(tone * Math.min(1, m * 1.6), x, y);
      out[i * 2] = 255;
      out[i * 2 + 1] = on ? 255 : 0;
    }
  const file = `public/intro/hand-${side}.png`;
  await sharp(out, { raw: { width: w, height: h, channels: 2 } }).png({ palette: true, colours: 2, compressionLevel: 9 }).toFile(file);
  console.log(file, w, "×", h);
}

const src = process.argv[2];
if (!src) throw new Error("usage: npx tsx scripts/intro-hands.ts <creation-of-adam.jpg>");
build(src, "left").then(() => build(src, "right"));
