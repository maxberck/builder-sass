// Runs synchronously right after #intro (src/app/page.tsx), before first paint: arms the intro unless the visitor
// prefers reduced motion or has already seen it this session. Without JS the intro never shows.
try {
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches && !sessionStorage.getItem("socle-intro"))
    document.getElementById("intro").setAttribute("data-play", "");
} catch {}
