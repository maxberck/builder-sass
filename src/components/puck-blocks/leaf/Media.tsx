import type { ComponentConfig } from "@measured/puck";
import { cellField, leafClass, LOCKED, type Cell, type LeafPuck } from "./cell";

const RATIOS = { "1/1": "aspect-square", "4/5": "aspect-[4/5]", "3/2": "aspect-[3/2]", "16/9": "aspect-video" };

export type MediaProps = {
  image: string;
  alt: string;
  ratio: keyof typeof RATIOS;
  caption: string;
  loading: "lazy" | "eager";
  cell?: Cell;
} & LeafPuck;

export function Media({ image, alt, ratio, caption, loading, cell, puck }: MediaProps) {
  const box = Object.hasOwn(RATIOS, ratio) ? RATIOS[ratio] : RATIOS["3/2"]; // always a reserved box: no layout shift
  const eager = loading === "eager";
  return (
    <figure ref={puck?.dragRef} className={leafClass(cell)}>
      <div className={`${box} w-full bg-muted`}>
        {typeof image === "string" && image && (
          // eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs
          <img src={image} alt={typeof alt === "string" ? alt : ""} loading={eager ? "eager" : "lazy"} {...(eager ? { fetchPriority: "high" as const } : {})} className="size-full object-cover" />
        )}
      </div>
      {caption && <figcaption className="mt-3 text-sm text-muted-foreground">{caption}</figcaption>}
    </figure>
  );
}

export const MediaConfig: ComponentConfig<MediaProps> = {
  label: "Image",
  inline: true,
  permissions: LOCKED,
  fields: {
    image: { type: "text", label: "Adresse de l’image" },
    alt: { type: "text", label: "Description de l’image (alt)" },
    ratio: { type: "select", label: "Format", options: [{ label: "Carré", value: "1/1" }, { label: "Portrait 4:5", value: "4/5" }, { label: "Paysage 3:2", value: "3/2" }, { label: "Large 16:9", value: "16/9" }] },
    caption: { type: "text", label: "Légende", contentEditable: true },
    loading: { type: "radio", label: "Chargement", options: [{ label: "Différé", value: "lazy" }, { label: "Immédiat (image du haut de page)", value: "eager" }] },
    cell: cellField,
  },
  defaultProps: { image: "", alt: "", ratio: "3/2", caption: "", loading: "lazy" },
  render: Media,
};
