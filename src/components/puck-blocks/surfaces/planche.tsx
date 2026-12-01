import type { ReactNode } from "react";

// Starburst for sound effects and names (flat, 12 points).
export const BURST = "[clip-path:polygon(50%_0,61%_18%,82%_8%,79%_30%,100%_35%,84%_52%,98%_72%,76%_74%,72%_96%,55%_82%,38%_100%,32%_78%,8%_86%,16%_63%,0_46%,18%_34%,8%_12%,32%_18%)]";

/** A speech balloon with its tail (bottom-left). */
export function Balloon({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`relative w-fit max-w-[16rem] rounded-[50%] border-[3px] border-foreground bg-card px-5 py-3 text-center text-sm leading-snug font-semibold text-card-foreground ${className}`}>
      {children}
      <span aria-hidden className="absolute -bottom-3 left-8 size-4 border-r-[3px] border-b-[3px] border-foreground bg-card [clip-path:polygon(0_0,100%_0,100%_100%)] rotate-[30deg]" />
    </p>
  );
}
