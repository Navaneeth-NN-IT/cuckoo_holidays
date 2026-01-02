import React, { useState, useEffect } from 'react'

export default function Hero(){
  const [wordIndex, setWordIndex] = useState(0);
  const [heroData, setHeroData] = useState({
    title: 'Discover the Unseen World',
    subtitle: 'Crafting unforgettable journeys from Coimbatore to the globe. Experience expert planning, affordable luxury, and 24/7 support for your perfect getaway.',
    desktop_image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
    mobile_image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
    desktop_opacity: 100,
    mobile_opacity: 100
  });
  const words = ["Unseen World", "Hidden Gems", "Perfect Trip", "Dream Vacation"];
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    // Fetch hero data
    fetch('/api/hero')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data) {
          setHeroData(data.data);
        }
      })
      .catch(err => console.error('Failed to load hero content', err));

    const interval = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % words.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="home" className="relative h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <picture>
          <source media="(max-width: 768px)" srcSet={heroData.mobile_image} />
          <img 
            src={heroData.desktop_image} 
            alt="Hero Background" 
            className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300"
            style={{ opacity: (isMobile ? (heroData.mobile_opacity ?? 100) : (heroData.desktop_opacity ?? 100)) / 100 }}
          />
        </picture>
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black/90"></div>
      </div>

      <div className="relative z-10 text-center px-4 max-w-6xl mx-auto mt-16">
        <div className="flex flex-col items-center">
          <span className="inline-block py-1 px-3 rounded-full bg-cuckoo-red/20 border border-cuckoo-red/30 text-cuckoo-red text-xs md:text-sm font-bold tracking-widest uppercase mb-6 backdrop-blur-sm animate-fade-in-up">
            Coimbatore's Premier Travel Agency
          </span>
          
          <h1 className="text-4xl md:text-7xl lg:text-8xl font-serif font-bold text-white mb-8 leading-tight tracking-tight animate-fade-in-up delay-200">
            {heroData.title.split(' ').slice(0, 2).join(' ')} <br className="hidden md:block" />
            <span key={wordIndex} className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-gray-400 animate-slide-up pb-2 will-change-transform">
              {words[wordIndex]}
            </span>
          </h1>
          
          <p className="mt-6 max-w-2xl mx-auto text-lg md:text-xl text-gray-300 mb-10 font-light leading-relaxed animate-fade-in-up delay-300">
            {heroData.subtitle}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-5 justify-center items-center animate-fade-in-up delay-500">
            <a href="#packages" className="group relative px-8 py-4 bg-cuckoo-red text-white rounded-full font-bold text-lg overflow-hidden shadow-lg shadow-cuckoo-red/30 transition-all hover:scale-105 hover:shadow-cuckoo-red/50 animate-pulse-glow">
              <span className="relative z-10 flex items-center gap-2">
                Explore Packages
                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-red-500 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300"></div>
            </a>
            
            <a href="#contact" className="group px-8 py-4 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full font-bold text-lg hover:bg-white/20 transition-all hover:scale-105">
              Plan Custom Trip
            </a>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div 
        onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}
        className="absolute bottom-10 left-1/2 transform -translate-x-1/2 hidden md:flex flex-col items-center gap-2 cursor-pointer z-20"
      >
        <div className="animate-float flex flex-col items-center gap-2 opacity-70 hover:opacity-100 transition-opacity">
          <span className="text-xs uppercase tracking-widest text-gray-400">Scroll to explore</span>
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center pt-2">
            <div className="w-1 h-2 bg-cuckoo-red rounded-full animate-bounce"></div>
          </div>
        </div>
      </div>
    </section>
  )
}
