import React from 'react';

export default function MarqueeSection() {
  const items = [
    "ADVENTURE", "LUXURY", "COMFORT", "MEMORIES", "EXPLORE", "DISCOVER", "JOURNEY", "EXPERIENCE"
  ];

  return (
    <div className="relative flex overflow-x-hidden bg-cuckoo-red py-3 border-y border-white/10">
      <div className="animate-marquee whitespace-nowrap flex items-center">
        {items.map((item, idx) => (
          <React.Fragment key={idx}>
            <span className="text-lg md:text-2xl font-bold text-white mx-6 tracking-widest font-serif italic">
              {item}
            </span>
            <span className="text-white/50 mx-3">•</span>
          </React.Fragment>
        ))}
        {/* Add a spacer at the end to ensure smooth gap */}
        <span className="mr-6"></span>
      </div>

      <div className="absolute top-0 py-3 animate-marquee2 whitespace-nowrap flex items-center">
        {items.map((item, idx) => (
          <React.Fragment key={idx}>
            <span className="text-lg md:text-2xl font-bold text-white mx-6 tracking-widest font-serif italic">
              {item}
            </span>
            <span className="text-white/50 mx-3">•</span>
          </React.Fragment>
        ))}
        <span className="mr-6"></span>
      </div>
      
      {/* Gradient Overlays for smooth fade edges */}
      <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-cuckoo-red to-transparent z-10"></div>
      <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-cuckoo-red to-transparent z-10"></div>
    </div>
  );
}
