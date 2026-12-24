import React from 'react';
import SectionHeader from './SectionHeader';

const Contact = () => {
  return (
    <section
      id="contact"
      className="w-full flex flex-col h-auto"
    >
      <div data-cinema-inner className="w-full flex flex-col">
        <div data-contact-header className="w-full will-change-transform">
          <SectionHeader id="07" title="CONTACT_NODE" />
        </div>

        <div
          data-contact-card
          data-motion-item
          className="flex-1 bg-[#0E0E11] border border-[#222222] p-8 md:p-12 font-mono flex flex-col items-center justify-center relative group will-change-transform"
        >
          <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-10 transition-opacity text-6xl text-[#00ADD8] pointer-events-none">
            @
          </div>

          <h3
            data-motion="split-line-mask"
            className="text-xl md:text-2xl text-[#EDEDED] mb-4 text-center"
          >
            INITIATE_HANDSHAKE
          </h3>
          <p className="text-[#6E737D] text-sm text-center max-w-md mb-8">
            Currently open for new opportunities. Whether you have a question or just want to say hi, I'll try my best to get back to you!
          </p>

          <a
            data-motion="magnetic-cta"
            data-magnetic-strength="0.28"
            href={`mailto:${import.meta.env.VITE_EMAIL || 'hk747p@gmail.com'}`}
            className="px-8 py-4 border border-[#222222] bg-[#050505] text-[#EDEDED] font-mono text-sm flex items-center gap-2 group cursor-pointer transition-colors hover:border-[#00ADD8] hover:text-[#00ADD8] hover:shadow-[0_0_10px_rgba(0,173,216,0.2)] active:scale-95"
          >
            [ SEND_TRANSMISSION ]
          </a>
        </div>
      </div>
    </section>
  );
};

export default Contact;
