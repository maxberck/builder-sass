import { Render, type Data } from "@measured/puck";
import { BAND_PREVIEW_CHILDREN } from "@/components/puck-blocks/layout/Band";
import { puckConfig } from "@/config/puck.config";

/** Band's `content` in a carousel thumbnail: the static children, rendered read-only; Puck's data is never touched. */
export function BandPreviewContent({ className }: { className?: string }) {
  return (
    <div className={className}>
      <Render config={puckConfig} data={{ root: { props: {} }, content: BAND_PREVIEW_CHILDREN } as unknown as Data} />
    </div>
  );
}
