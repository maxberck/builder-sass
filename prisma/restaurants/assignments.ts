// Prints who uses what (style, motion, navbar, footer, every page's blocks). Run: npx tsx prisma/restaurants/assignments.ts [site]
import { RESTAURANTS } from "./index";

const key = (b: { type: string; props: object }) => {
  const p = b.props as { layout?: string; variant?: string; tone?: string };
  return [b.type, p.layout ?? p.variant].filter(Boolean).join(":") + (p.tone && p.tone !== "default" ? `.${p.tone}` : "");
};
RESTAURANTS.forEach((r, i) => {
  const site = r.domain.replace(".localhost", "");
  if (process.argv[2] && !site.includes(process.argv[2])) return;
  console.log(`${i + 1} ${site} [${r.showcase.style}] ${r.motion} · ${r.theme} · signature ${r.signature}`);
  for (const p of r.pages) console.log(`   ${p.slug}: ${p.content.map(key).join(" | ")}`);
});
