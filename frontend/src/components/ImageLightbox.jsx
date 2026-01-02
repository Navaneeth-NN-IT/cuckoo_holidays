import React, { useEffect, useState } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'

export default function ImageLightbox({ images, initialIndex = 0, onClose }) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') prevImage()
      if (e.key === 'ArrowRight') nextImage()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [currentIndex])

  const prevImage = (e) => {
    if (e) e.stopPropagation()
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
  }

  const nextImage = (e) => {
    if (e) e.stopPropagation()
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
  }

  if (!images || images.length === 0) return null

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <button 
        onClick={onClose}
        className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors p-2 z-10"
      >
        <X size={32} />
      </button>

      <div className="relative w-full h-full flex items-center justify-center" onClick={e => e.stopPropagation()}>
        {images.length > 1 && (
          <button 
            onClick={prevImage}
            className="absolute left-2 sm:left-8 p-2 text-white/70 hover:text-white transition-colors hover:bg-white/10 rounded-full z-10"
          >
            <ChevronLeft size={48} />
          </button>
        )}

        <img 
          src={images[currentIndex]} 
          alt={`Gallery ${currentIndex + 1}`}
          className="max-h-full max-w-full object-contain rounded-lg shadow-2xl select-none"
        />

        {images.length > 1 && (
          <button 
            onClick={nextImage}
            className="absolute right-2 sm:right-8 p-2 text-white/70 hover:text-white transition-colors hover:bg-white/10 rounded-full z-10"
          >
            <ChevronRight size={48} />
          </button>
        )}

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/70 bg-black/50 px-4 py-2 rounded-full text-sm backdrop-blur-md">
          {currentIndex + 1} / {images.length}
        </div>
      </div>
    </div>
  )
}
