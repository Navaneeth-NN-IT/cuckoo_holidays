import React, { useEffect, useState } from 'react';

export default function Preloader({ loading }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!loading) {
      const shouldSkip = sessionStorage.getItem('skipPreloader') === 'true';
      const delay = shouldSkip ? 0 : 800; // Allow exit animation to finish unless skipped
      const timer = setTimeout(() => setVisible(false), delay);
      return () => clearTimeout(timer);
    } else {
      setVisible(true);
    }
  }, [loading]);

  if (!visible) return null;

  return (
    <div 
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-gray-900 transition-all duration-700 ease-in-out ${
        loading ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div className="relative flex flex-col items-center justify-center">
        {/* Ripple/Glow Effect */}
        <div className="absolute w-32 h-32 bg-cuckoo-red/20 rounded-full animate-ping opacity-75"></div>
        <div className="absolute w-48 h-48 bg-cuckoo-red/10 rounded-full animate-pulse"></div>
        
        {/* Logo */}
        <div className="relative z-10 p-6 bg-gray-800/50 backdrop-blur-sm rounded-full border border-gray-700 shadow-2xl">
          <img 
            src="/logo.png" 
            alt="Cuckoo" 
            className="w-20 h-20 md:w-24 md:h-24 object-contain animate-float"
          />
        </div>

        {/* Loading Indicator */}
        <div className="mt-10 w-48 h-1 bg-gray-800 rounded-full overflow-hidden relative">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cuckoo-red to-transparent animate-shimmer"></div>
        </div>
        
        <p className="mt-4 text-gray-500 text-xs font-medium tracking-[0.3em] uppercase animate-pulse">Loading Experience</p>
      </div>
    </div>
  );
}
