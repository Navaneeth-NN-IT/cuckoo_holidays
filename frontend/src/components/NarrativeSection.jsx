import React, { useEffect, useRef, useState } from 'react';
import LazyImage from './LazyImage';

const defaultChapters = [
  {
    id: 1,
    title: "The Beginning",
    text: "Every great journey starts with a single step. At Cuckoo Holidays, we handle the details so you can focus on the dream. From the moment you book, your adventure begins.",
    desktopImage: "/D1.JPG",
    mobileImage: "/M1.JPG"
  },
  {
    id: 2,
    title: "The Experience",
    text: "Immerse yourself in the unknown. Whether it's the serene backwaters of Kerala or the majestic peaks of the Himalayas, we guide you to the heart of every destination.",
    desktopImage: "/D2.JPG",
    mobileImage: "/M2.JPG"
  },
  {
    id: 3,
    title: "The Memory",
    text: "Travel is the only thing you buy that makes you richer. We ensure every moment is captured, every smile is genuine, and every memory lasts a lifetime.",
    desktopImage: "/D3.JPG",
    mobileImage: "/M3.JPG"
  }
];

export default function NarrativeSection() {
  const [activeChapter, setActiveChapter] = useState(0);
  const [chapters, setChapters] = useState(defaultChapters);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const sectionRef = useRef(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    fetch('/api/narrative')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data.length > 0) {
          // Map database fields to component fields
          const mappedChapters = data.data.map(item => ({
            id: item.id,
            title: item.title,
            text: item.description,
            desktopImage: item.desktop_image,
            mobileImage: item.mobile_image,
            desktopOpacity: item.desktop_opacity ?? 80,
            mobileOpacity: item.mobile_opacity ?? 60
          }));
          setChapters(mappedChapters);
        }
      })
      .catch(err => console.error('Failed to load narrative content', err));
  }, []);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (!sectionRef.current) {
            ticking = false;
            return;
          }
          
          const sectionTop = sectionRef.current.offsetTop;
          const sectionHeight = sectionRef.current.offsetHeight;
          const scrollY = window.scrollY;
          const windowHeight = window.innerHeight;

          const start = sectionTop;
          const end = sectionTop + sectionHeight - windowHeight;
          
          let newChapter = 0;

          if (scrollY < start) {
            newChapter = 0;
          } else if (scrollY > end) {
            newChapter = chapters.length - 1;
          } else {
            const progress = (scrollY - start) / (end - start);
            const index = Math.floor(progress * chapters.length);
            newChapter = Math.min(Math.max(index, 0), chapters.length - 1);
          }

          setActiveChapter(prev => prev !== newChapter ? newChapter : prev);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <section ref={sectionRef} className="relative h-[300vh] bg-black">
      <div className="sticky top-0 h-screen flex items-center overflow-hidden">
        {/* Background Images */}
        {chapters.map((chapter, index) => (
          <div 
            key={chapter.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === activeChapter ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              opacity: index === activeChapter ? (isMobile ? (chapter.mobileOpacity ?? 60) : (chapter.desktopOpacity ?? 80)) / 100 : 0
            }}
          >
            <LazyImage 
              src={isMobile ? chapter.mobileImage : chapter.desktopImage}
              alt={chapter.title}
              className="w-full h-full"
            />
            <div className="absolute inset-0 bg-black/70 md:bg-gradient-to-r md:from-black md:via-black/70 md:to-transparent"></div>
          </div>
        ))}

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 w-full grid grid-cols-1 md:grid-cols-2 h-full items-center">
          <div className="md:pr-12 relative">
            <div className="grid grid-cols-1 grid-rows-1">
              {chapters.map((chapter, index) => (
                <div 
                  key={chapter.id}
                  className={`col-start-1 row-start-1 transition-all duration-1000 ease-out transform will-change-transform ${
                    index === activeChapter 
                      ? 'opacity-100 translate-y-0 blur-0' 
                      : 'opacity-0 translate-y-12 blur-sm pointer-events-none'
                  }`}
                >
                  <div className="flex items-center gap-4 mb-4 md:mb-6">
                    <span className="text-cuckoo-red font-bold text-4xl md:text-6xl opacity-20">0{chapter.id}</span>
                    <div className="h-[1px] w-12 md:w-20 bg-cuckoo-red"></div>
                  </div>
                  <h2 className="text-3xl md:text-5xl lg:text-7xl font-serif font-bold text-white mb-4 md:mb-8 leading-tight">
                    {chapter.title}
                  </h2>
                  <p className="text-base md:text-xl text-gray-300 leading-relaxed max-w-lg">
                    {chapter.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="absolute right-4 md:right-8 top-1/2 transform -translate-y-1/2 flex-col gap-4 hidden md:flex">
          {chapters.map((_, index) => (
            <div 
              key={index}
              className={`w-1 transition-all duration-300 rounded-full ${
                index === activeChapter ? 'h-12 bg-cuckoo-red' : 'h-2 bg-gray-700'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
