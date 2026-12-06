import { Render, type Config, type Data } from "@measured/puck";
import { BAND_PREVIEW_CHILDREN } from "@/components/puck-blocks/layout/Band";
import { puckConfig } from "@/config/puck.config";

// No root: the page root's div.site-theme (bg-background, min-h-screen) would repaint the Band's tone.
const config = { components: puckConfig.components } as Config;

/** Band's `content` in a carousel thumbnail: the static children, rendered read-only; Puck's data is never touched. */
export function BandPreviewContent({ className }: { className?: string }) {
  return (
    <div className={className}>
      <Render config={config} data={{ root: { props: {} }, content: BAND_PREVIEW_CHILDREN } as unknown as Data} />
    </div>
  );
}
