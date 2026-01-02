import React, { useState, useEffect } from 'react';

const LazyImage = ({ src, alt, className = '', imgClassName = '', imgStyle = {}, loading = 'lazy', fallbackSrc, ...props }) => {
  const [status, setStatus] = useState('loading'); // loading, loaded, error
  const [currentSrc, setCurrentSrc] = useState(src);

  useEffect(() => {
    if (!src) {
      setStatus('error');
      return;
    }

    // Reset status when src changes
    setStatus('loading');
    setCurrentSrc(src);
    
    // Check if image is already cached
    const img = new Image();
    img.src = src;
    if (img.complete) {
      setStatus('loaded');
    }
  }, [src]);

  const handleError = () => {
    if (fallbackSrc && currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
      setStatus('loading'); // Reset to loading for fallback
    } else {
      setStatus('error');
    }
  };

  return (
    <div className={`relative overflow-hidden bg-gray-900 ${className}`} {...props}>
      {/* Placeholder */}
      <div 
        className={`absolute inset-0 bg-gray-800 transition-opacity duration-500 ${
          status === 'loading' ? 'animate-pulse opacity-100' : 'opacity-0'
        }`} 
      />
      
      {/* Image */}
      {status !== 'error' ? (
        <img
          key={currentSrc}
          src={currentSrc}
          alt={alt}
          className={`w-full h-full object-cover transition-opacity duration-700 ease-in-out ${
            status === 'loaded' ? 'opacity-100' : 'opacity-0'
          } ${imgClassName}`}
          style={imgStyle}
          onLoad={() => setStatus('loaded')}
          onError={handleError}
          loading={loading}
          decoding="async"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900 text-gray-600">
           <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
           </svg>
        </div>
      )}
    </div>
  );
};

export default LazyImage;
