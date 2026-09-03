import React from 'react';

const MarqueeText = ({ texts }) => {
  return (
   <div className="relative w-full max-w-[1550px] mx-auto h-10 bg-[#005191] text-white overflow-hidden flex items-center rounded-sm shadow-inner">
      
      {/* Blur សងខាង */}
      <div className="absolute left-0 top-0 w-28 h-full bg-gradient-to-r from-[#005191] via-[#005191]/80 to-transparent z-10" />
      <div className="absolute right-0 top-0 w-28 h-full bg-gradient-to-l from-[#005191] via-[#005191]/80 to-transparent z-10" />

      {/* កុងតឺន័ររត់ */}
      <div className="flex animate-marquee hover:pause whitespace-nowrap">
        {/* ប្រើមេគុណ ២ ដង ដើម្បីឱ្យវាបន្តគ្នា */}
        {[...texts, ...texts].map((text, i) => (
          <div key={i} className="flex items-center mx-10 text-sm font-medium">
            <span>{text}</span>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); } /* រត់ត្រឹមតែពាក់កណ្តាល ទើបមិនកន្តាក់ */
        }
        .animate-marquee {
          display: flex;
          animation: marquee 40s linear infinite;
          will-change: transform; /* បន្ថែម ដើម្បីឱ្យរត់រលូនក្នុង Browser */
        }
        .hover\:pause:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
};

export default MarqueeText;