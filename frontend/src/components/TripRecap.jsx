import React, { useState, useEffect, useRef } from 'react';
import { X, Play, Pause, Volume2, VolumeX, Music, MapPin, Users, Calendar } from 'lucide-react';

const EMOTIONAL_CAPTIONS = [
  "Moments to cherish forever ✨",
  "Laughter, joy, and memories 💖",
  "The world is yours to explore 🌍",
  "Unforgettable experiences 🌟",
  "Friendships made stronger 🤝",
  "Beautiful destinations 🏔️",
  "A journey of a thousand miles 🚀",
  "Capturing the perfect moment 📸",
  "Pure happiness 😊",
  "Adventures that last a lifetime 🎒"
];

// Emotional background music (Royalty Free placeholder)
const BGM_URL = "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=emotional-piano-112686.mp3";

export default function TripRecap({ trip, members, places, onClose }) {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slides, setSlides] = useState([]);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false); // Start paused for "Click to Start"
  const [hasStarted, setHasStarted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const progressInterval = useRef(null);
  const audioRef = useRef(new Audio(BGM_URL));
  const videoRef = useRef(null);

  useEffect(() => {
    fetchMedia();
    
    // Setup Audio
    audioRef.current.loop = true;
    audioRef.current.volume = 0.5;

    return () => {
      audioRef.current.pause();
      audioRef.current.src = "";
      if (progressInterval.current) clearInterval(progressInterval.current);
    };
  }, [trip.id]);

  // Handle Mute Toggle
  useEffect(() => {
    if(audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const fetchMedia = async () => {
    try {
      const res = await fetch(`/api/trips/${trip.id}/media`);
      const data = await res.json();
      if (data.success) {
        generateSlides(data.data || []);
      } else {
        generateSlides([]);
      }
    } catch (err) {
      console.error('Failed to load media', err);
      generateSlides([]);
    } finally {
      setLoading(false);
    }
  };

  const generateSlides = (mediaItems) => {
    const newSlides = [];
    
    // 1. Intro Slide
    newSlides.push({
      type: 'intro',
      title: trip.trip_name,
      subtitle: "A Journey to Remember",
      date: `${new Date(trip.start_date).getFullYear()}`,
      duration: 5000,
      bg: 'bg-black'
    });

    // 2. Destination Reveal
    newSlides.push({
      type: 'destination',
      title: trip.destination,
      subtitle: `${trip.total_days} Days • ${trip.total_nights} Nights`,
      duration: 4000,
      bg: 'bg-zinc-900'
    });

    // 3. The Squad
    newSlides.push({
      type: 'stats',
      title: "The Squad",
      content: members.map(m => m.name).slice(0, 6),
      extraCount: members.length > 6 ? members.length - 6 : 0,
      duration: 4000,
      bg: 'bg-zinc-900'
    });

    // 4. Places (Interspersed)
    if (places && places.length > 0) {
      newSlides.push({
        type: 'text-list',
        title: "Places We Explored",
        items: places.map(p => p.place_name).slice(0, 5),
        duration: 4000,
        bg: 'bg-zinc-900'
      });
    }

    // 5. Media Slides (The Core Emotion)
    const validMedia = mediaItems.filter(m => m.file_type === 'image' || m.file_type === 'video');
    
    if (validMedia.length > 0) {
      // Shuffle and pick best moments
      const shuffled = [...validMedia].sort(() => 0.5 - Math.random()).slice(0, 15);
      
      shuffled.forEach((item, index) => {
        newSlides.push({
          type: 'media',
          media: item,
          caption: EMOTIONAL_CAPTIONS[index % EMOTIONAL_CAPTIONS.length],
          duration: item.file_type === 'video' ? 0 : 3000, // 3 seconds for photos
          bg: 'bg-black'
        });
      });
    } else {
      // Fallback text slides if no media
      EMOTIONAL_CAPTIONS.slice(0, 5).forEach((caption, index) => {
        newSlides.push({
          type: 'quote',
          text: caption,
          duration: 4000,
          bg: 'bg-zinc-900'
        });
      });
    }

    // 6. Outro Slide
    newSlides.push({
      type: 'outro',
      title: "Until Next Time",
      subtitle: "Cuckoo Holidays",
      message: "Every journey tells a story. Thank you for letting us be part of yours. ✨",
      duration: 6000,
      bg: 'bg-black'
    });

    setSlides(newSlides);
  };

  const startRecap = () => {
    setHasStarted(true);
    setIsPlaying(true);
    audioRef.current.play().catch(() => { /* Audio play failed - user interaction required */ });
  };

  useEffect(() => {
    if (!hasStarted || !isPlaying || slides.length === 0) return;

    const currentSlide = slides[currentSlideIndex];
    let duration = currentSlide.duration;

    // Video duration handling
    if (currentSlide.type === 'media' && currentSlide.media.file_type === 'video') {
       duration = 15000; // Max 15 seconds for videos
    }

    const startTime = Date.now();
    setProgress(0);

    progressInterval.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min((elapsed / duration) * 100, 100);
      setProgress(pct);

      if (elapsed >= duration) {
        advanceSlide();
      }
    }, 50);

    return () => clearInterval(progressInterval.current);
  }, [currentSlideIndex, isPlaying, hasStarted, slides]);

  const advanceSlide = () => {
    if (currentSlideIndex < slides.length - 1) {
      setCurrentSlideIndex(prev => prev + 1);
    } else {
      // Fade out audio at end
      const fadeOut = setInterval(() => {
        if(audioRef.current.volume > 0.05) {
          audioRef.current.volume -= 0.05;
        } else {
          clearInterval(fadeOut);
          onClose();
        }
      }, 200);
    }
  };

  const handleVideoEnded = () => {
    advanceSlide();
  };

  if (loading || slides.length === 0) return null;

  // Start Screen
  if (!hasStarted) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center animate-fade-in">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?ixlib=rb-4.0.3&auto=format&fit=crop&w=2021&q=80')] bg-cover bg-center opacity-30 blur-sm"></div>
        <div className="relative z-10 text-center space-y-8 p-8">
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-white mb-2">Ready to relive the magic?</h1>
          <p className="text-xl text-gray-300">Turn up your volume for the best experience 🎧</p>
          
          <button 
            onClick={startRecap}
            className="group relative inline-flex items-center justify-center w-20 h-20 bg-white rounded-full hover:scale-110 transition-transform duration-300 shadow-[0_0_30px_rgba(255,255,255,0.3)]"
          >
            <Play className="w-8 h-8 text-black ml-1 group-hover:text-cuckoo-red transition-colors" fill="currentColor" />
            <span className="absolute -bottom-10 text-sm font-bold text-white tracking-widest uppercase opacity-0 group-hover:opacity-100 transition-opacity">Play</span>
          </button>
        </div>
        <button onClick={onClose} className="absolute top-8 right-8 text-gray-400 hover:text-white transition-colors">
          <X size={24} />
        </button>
      </div>
    );
  }

  const slide = slides[currentSlideIndex];

  return (
    <div className="fixed inset-0 z-50 bg-black flex items-center justify-center overflow-hidden">
      {/* Progress Bars */}
      <div className="absolute top-0 left-0 right-0 flex gap-0.5 z-30 px-2 pt-2">
        {slides.map((s, i) => (
          <div key={i} className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
            <div 
              className={`h-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.5)] transition-all duration-100 ease-linear ${
                i < currentSlideIndex ? 'w-full' : 
                i === currentSlideIndex ? 'w-full' : 'w-0'
              }`}
              style={{ 
                width: i === currentSlideIndex ? `${progress}%` : undefined,
                transition: i === currentSlideIndex ? 'none' : undefined 
              }}
            />
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="absolute top-6 right-6 z-30 flex items-center gap-4">
        <button onClick={() => setIsMuted(!isMuted)} className="text-white/70 hover:text-white transition-colors p-2 bg-black/20 backdrop-blur-md rounded-full">
          {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
        <button onClick={onClose} className="text-white/70 hover:text-white transition-colors p-2 bg-black/20 backdrop-blur-md rounded-full">
          <X size={20} />
        </button>
      </div>

      {/* Content Area */}
      <div className="w-full h-full relative flex flex-col items-center justify-center" onClick={() => advanceSlide()}>
        
        {/* Animated Background for Text Slides */}
        {slide.type !== 'media' && (
          <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-black to-gray-900 animate-pulse-slow" />
        )}

        {/* Slide Content */}
        <div className="relative z-10 w-full h-full flex items-center justify-center">
          
          {slide.type === 'intro' && (
            <div className="text-center px-6 animate-fade-in-up">
              <p className="text-xl md:text-2xl text-cuckoo-red font-medium mb-4 tracking-widest uppercase">{slide.subtitle}</p>
              <h1 className="text-5xl md:text-8xl font-serif font-bold text-white mb-6 leading-tight">{slide.title}</h1>
              <p className="text-3xl text-gray-400 font-light">{slide.date}</p>
            </div>
          )}

          {slide.type === 'destination' && (
            <div className="text-center px-6 animate-zoom-in">
              <div className="inline-block p-4 rounded-full bg-white/5 mb-8 backdrop-blur-sm border border-white/10">
                <MapPin className="w-12 h-12 text-cuckoo-red" />
              </div>
              <h2 className="text-4xl md:text-7xl font-bold text-white mb-6">{slide.title}</h2>
              <p className="text-2xl text-gray-300">{slide.subtitle}</p>
            </div>
          )}

          {slide.type === 'stats' && (
            <div className="text-center px-6 max-w-4xl w-full animate-fade-in">
              <h2 className="text-3xl font-bold text-white mb-12 flex items-center justify-center gap-3">
                <Users className="w-8 h-8 text-cuckoo-red" />
                {slide.title}
              </h2>
              <div className="flex flex-wrap justify-center gap-4">
                {slide.content.map((name, idx) => (
                  <span 
                    key={idx} 
                    className="px-6 py-3 bg-white/5 border border-white/10 rounded-full text-xl text-white backdrop-blur-md animate-pop-in"
                    style={{ animationDelay: `${idx * 100}ms` }}
                  >
                    {name}
                  </span>
                ))}
                {slide.extraCount > 0 && (
                  <span className="px-6 py-3 bg-cuckoo-red/20 border border-cuckoo-red/30 rounded-full text-xl text-cuckoo-red backdrop-blur-md animate-pop-in" style={{ animationDelay: `${slide.content.length * 100}ms` }}>
                    +{slide.extraCount} others
                  </span>
                )}
              </div>
            </div>
          )}

          {slide.type === 'text-list' && (
            <div className="text-center px-6 animate-fade-in">
              <h2 className="text-3xl font-bold text-white mb-12">{slide.title}</h2>
              <div className="space-y-6">
                {slide.items.map((item, idx) => (
                  <div 
                    key={idx} 
                    className="text-3xl md:text-4xl text-white font-serif italic opacity-0 animate-slide-up-fade" 
                    style={{ animationDelay: `${idx * 400}ms`, animationFillMode: 'forwards' }}
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
          )}

          {slide.type === 'quote' && (
            <div className="max-w-3xl px-8 text-center animate-fade-in">
              <div className="text-4xl md:text-6xl font-serif italic text-white leading-tight">
                "{slide.text}"
              </div>
            </div>
          )}

          {slide.type === 'media' && (
            <div className="absolute inset-0 bg-black">
              {slide.media.file_type === 'video' ? (
                <video
                  ref={videoRef}
                  src={slide.media.file_path}
                  className="w-full h-full object-contain"
                  autoPlay
                  muted={false} 
                  playsInline
                  onEnded={handleVideoEnded}
                />
              ) : (
                <>
                  <div className="absolute inset-0 animate-ken-burns-slow">
                    <img 
                      src={slide.media.file_path} 
                      alt="Memory" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {/* Cinematic Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/30" />
                  
                  <div className="absolute bottom-12 left-0 right-0 text-center p-8 animate-fade-in-up">
                    <p className="text-2xl md:text-3xl text-white font-serif italic drop-shadow-lg">{slide.caption}</p>
                  </div>
                </>
              )}
            </div>
          )}

          {slide.type === 'outro' && (
            <div className="text-center px-6 animate-zoom-out">
              <h2 className="text-5xl md:text-7xl font-bold text-white mb-8">{slide.title}</h2>
              <div className="w-32 h-1 bg-cuckoo-red mx-auto rounded-full mb-8"></div>
              <p className="text-xl md:text-2xl text-gray-300 font-serif italic mb-8 max-w-2xl mx-auto leading-relaxed">
                "{slide.message}"
              </p>
              <p className="text-xl text-gray-400 tracking-[0.5em] uppercase">{slide.subtitle}</p>
            </div>
          )}

        </div>
      </div>
      
      <style>{`
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes fade-in-up { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes zoom-in { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
        @keyframes zoom-out { from { opacity: 0; transform: scale(1.1); } to { opacity: 1; transform: scale(1); } }
        @keyframes pop-in { 
          0% { opacity: 0; transform: scale(0.5); } 
          70% { transform: scale(1.1); } 
          100% { opacity: 1; transform: scale(1); } 
        }
        @keyframes slide-up-fade { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes ken-burns-slow {
          0% { transform: scale(1); }
          100% { transform: scale(1.15); }
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.8; }
        }
        
        .animate-fade-in { animation: fade-in 1s ease-out forwards; }
        .animate-fade-in-up { animation: fade-in-up 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .animate-zoom-in { animation: zoom-in 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .animate-zoom-out { animation: zoom-out 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .animate-pop-in { animation: pop-in 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
        .animate-slide-up-fade { animation: slide-up-fade 0.8s ease-out forwards; }
        .animate-ken-burns-slow { animation: ken-burns-slow 10s ease-out forwards; }
        .animate-pulse-slow { animation: pulse-slow 4s infinite ease-in-out; }
      `}</style>
    </div>
  );
}
