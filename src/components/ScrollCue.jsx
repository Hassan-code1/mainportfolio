import React from 'react';
import { ArrowDown } from 'lucide-react';

/**
 * Matches Noomo's `.bottom-fix` / `.scroll-down` cue (`scroll-cue`).
 * Text fades within the first 20vmin of scroll; entire cue fades by 180vmin.
 */
const ScrollCue = () => {
  return (
    <div
      data-motion="scroll-cue"
      aria-hidden="true"
      className="fixed bottom-6 right-6 z-40 hidden lg:flex flex-col items-center gap-2 pointer-events-none font-mono text-[10px] tracking-[0.2em] text-[#6E737D] uppercase"
    >
      <span data-motion-part="cue-text">SCROLL</span>
      <div
        data-motion-part="cue-arrow"
        className="w-7 h-7 border border-[#222222] bg-[#0E0E11]/90 flex items-center justify-center text-[#00ADD8]"
      >
        <ArrowDown size={13} strokeWidth={1.75} />
      </div>
    </div>
  );
};

export default ScrollCue;
