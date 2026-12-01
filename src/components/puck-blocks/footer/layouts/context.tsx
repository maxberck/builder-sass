import type { ReactNode } from "react";
import type { FooterProps } from "@/components/puck-blocks/footer/Footer";

// What the layout files share: the block's props and the parts several layouts draw.
export function footerContext(p: FooterProps, mail: ReactNode) {
  const { brand, note, address, text } = p;
  const facts = p.facts ?? [];
  const tail = (cls = "text-muted-foreground") => (
    <div className={`mt-8 flex flex-wrap gap-x-6 gap-y-1 text-sm ${cls}`}>
      {mail}
      <p>{text}</p>
    </div>
  );
  const b = (cls: string) => <p className={`site-heading break-words ${cls}`}>{brand}</p>;
  const addr = (cls = "") => address && <p className={`whitespace-pre-line ${cls}`}>{address}</p>;
  const legal = (cls = "text-muted-foreground") => (
    <div className={`flex flex-wrap gap-x-6 gap-y-1 text-sm ${cls}`}>
      {mail}
      <p>{text}</p>
    </div>
  );
  return { p, mail, brand, note, address, text, facts, tail, b, addr, legal };
}
export type FooterContext = ReturnType<typeof footerContext>;
