import React from 'react';

const SectionHeader = ({ id, title }) => {
  return (
    <div className="flex flex-col gap-1.5 sm:gap-2 w-full mb-3 sm:mb-4 lg:mb-5 xl:mb-7" data-motion-tag>
      <h2 className="font-mono text-[#EDEDED] font-bold tracking-widest text-sm md:text-base uppercase">
        <span className="text-[#6E737D] mr-3">[{id}]</span>
        {title}
      </h2>
      <div
        data-motion="hairline-draw"
        data-origin="center"
        className="w-full h-px bg-[#222222] relative"
      >
        <div className="absolute left-0 top-0 h-full w-8 bg-[#00ADD8]"></div>
      </div>
    </div>
  );
};

export default SectionHeader;
