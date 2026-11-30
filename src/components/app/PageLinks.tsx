import Link from "next/link";
import { textLink } from "@/components/landing/ui";

// Own file: the client-side catalog renders it, AppShell is server-only (session, logout action).
/** Links to each page of a site in the editor. */
export function PageLinks({ siteId, slugs }: { siteId: string; slugs: string[] }) {
  return (
    <ul className="flex flex-wrap gap-x-3 font-mono text-xs">
      {slugs.map((slug) => (
        <li key={slug}>
          <Link href={slug === "/" ? `/editor/${siteId}` : `/editor/${siteId}?slug=${encodeURIComponent(slug)}`} className={textLink}>
            {slug === "/" ? "accueil" : slug}
          </Link>
        </li>
      ))}
    </ul>
  );
}
