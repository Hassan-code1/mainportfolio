import React from 'react';

/**
 * Matches Noomo's Section 00 Preloader (`preloader-curtain`).
 * Wiped bottom-to-top via clip-path polygon in 1.2s using `noomoCurtainEase`.
 * Styled strictly in the portfolio's existing dark cyber-minimalist palette.
 */
const Preloader = () => {
  return (
    <div
      data-motion="preloader-curtain"
      aria-hidden="true"
      className="fixed inset-0 z-[1000] bg-[#050505] flex flex-col items-center justify-center font-mono select-none"
      style={{ clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' }}
    >
      <div className="flex flex-col items-center gap-4 px-6">
        <div className="flex items-center gap-2 text-xs tracking-[0.25em] text-[#00ADD8] uppercase">
          <span className="w-2 h-2 bg-[#47A248] animate-pulse" />
          <span>SYS.INITIALIZING</span>
        </div>
        <div className="w-48 h-px bg-[#222222] relative overflow-hidden">
          <div className="absolute inset-y-0 left-0 w-1/2 bg-[#00ADD8] animate-[preloaderSlide_1s_ease-in-out_infinite]" />
        </div>
        <div className="text-[10px] tracking-[0.2em] text-[#6E737D] uppercase">
          HASSAN_KHAN // PORTFOLIO
        </div>
      </div>
    </div>
  );
};

export default Preloader;
