import { editorHref, pageLabel } from "@/app/editor/[siteId]/slug";
import { pillLink } from "@/components/ui/pills";

/**
 * Links to each page of a site in the editor. Every link to the editor is a plain <a>: a soft navigation keeps the
 * previous editor hidden (Activity) and Puck finds its canvas by the document-wide id #preview-frame.
 */
export function PageLinks({ siteId, slugs }: { siteId: string; slugs: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {slugs.map((slug) => (
        <li key={slug}>
          <a href={editorHref(siteId, slug)} className={pillLink}>
            <span className="sr-only">Modifier </span>{pageLabel(slug)}
          </a>
        </li>
      ))}
    </ul>
  );
}
