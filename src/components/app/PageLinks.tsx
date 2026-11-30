import { editorHref, pageLabel } from "@/app/editor/[siteId]/slug";
import { textLink } from "@/components/landing/ui";

// Own file: the client-side catalog renders it, AppShell is server-only (session, logout action).
/**
 * Links to each page of a site in the editor. Every link to the editor is a plain <a>: a soft navigation keeps the
 * previous editor hidden (Activity) and Puck finds its canvas by the document-wide id #preview-frame.
 */
export function PageLinks({ siteId, slugs }: { siteId: string; slugs: string[] }) {
  return (
    <ul className="flex flex-wrap gap-x-3 font-mono text-xs">
      {slugs.map((slug) => (
        <li key={slug}>
          <a href={editorHref(siteId, slug)} className={textLink}>
            {pageLabel(slug)}
          </a>
        </li>
      ))}
    </ul>
  );
}
