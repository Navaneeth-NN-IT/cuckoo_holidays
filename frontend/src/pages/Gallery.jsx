import React, { useState, useEffect, useRef } from 'react'
import { 
  Image as ImageIcon, 
  Film, 
  X, 
  ChevronLeft, 
  ChevronRight,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Settings,
  Maximize,
  Minimize
} from 'lucide-react'
import LazyImage from '../components/LazyImage'
import { Helmet } from 'react-helmet-async'

export default function Gallery() {
  const [media, setMedia] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('image') // image, video
  const [selectedMedia, setSelectedMedia] = useState(null)

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    fetchMedia()
  }, [])

  // Reset page when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [filter]);

  const fetchMedia = async () => {
    try {
      const response = await fetch('/api/media/public')
      const result = await response.json()
      if (result.success) {
        setMedia(result.data)
      }
    } catch (error) {
      console.error('Error fetching gallery media:', error)
    } finally {
      setLoading(false)
    }
  }

  // Helper to check if item is video
  const isVideo = (item) => {
    if (item.file_type === 'video') return true;
    if (!item.file_path) return false;
    const ext = item.file_path.split('.').pop().toLowerCase();
    return ['mp4', 'mov', 'avi', 'wmv', 'flv', 'webm'].includes(ext);
  }

  const filteredMedia = media.filter(item => {
    if (filter === 'all') return true;
    if (filter === 'video') return isVideo(item);
    if (filter === 'image') return !isVideo(item);
    return true;
  });

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentMedia = filteredMedia.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredMedia.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handlePrev = (e) => {
    e && e.stopPropagation()
    const currentIndex = filteredMedia.findIndex(m => m.id === selectedMedia.id)
    const prevIndex = (currentIndex - 1 + filteredMedia.length) % filteredMedia.length
    setSelectedMedia(filteredMedia[prevIndex])
  }

  const handleNext = (e) => {
    e && e.stopPropagation()
    const currentIndex = filteredMedia.findIndex(m => m.id === selectedMedia.id)
    const nextIndex = (currentIndex + 1) % filteredMedia.length
    setSelectedMedia(filteredMedia[nextIndex])
  }

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!selectedMedia) return
      if (e.key === 'ArrowLeft') handlePrev()
      if (e.key === 'ArrowRight') handleNext()
      if (e.key === 'Escape') setSelectedMedia(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedMedia, filteredMedia])

  return (
    <div className="min-h-screen pt-8 pb-12 px-4">
      <Helmet>
        <title>Gallery - Cuckoo Holidays | Travel Memories</title>
        <meta name="description" content="View our travel gallery featuring photos and videos from our happy customers. Experience the beauty of destinations like Ooty, Kodaikanal, Kerala, and more." />
        <link rel="canonical" href="https://cuckooholidays.com/gallery" />
      </Helmet>
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-serif font-bold mb-6 text-white">Our Travel Gallery</h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Explore the beautiful moments captured during our trips. From breathtaking landscapes to joyful memories.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          <button 
            onClick={() => setFilter('image')}
            className={`px-6 py-2 rounded-full transition flex items-center gap-2 ${filter === 'image' ? 'bg-cuckoo-red text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
          >
            <ImageIcon size={18} /> Photos
          </button>
          <button 
            onClick={() => setFilter('video')}
            className={`px-6 py-2 rounded-full transition flex items-center gap-2 ${filter === 'video' ? 'bg-cuckoo-red text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
          >
            <Film size={18} /> Videos
          </button>
        </div>

        {/* Gallery Grid */}
        {loading ? (
          <div className="text-center py-20 text-gray-500">Loading gallery...</div>
        ) : filteredMedia.length === 0 ? (
          <div className="text-center py-20 text-gray-500">No media found in the gallery yet.</div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {currentMedia.map((item, index) => (
                <GalleryItem 
                  key={`${item.source || 'media'}-${item.id}-${index}`} 
                  item={item} 
                  onClick={() => setSelectedMedia(item)} 
                />
              ))}
            </div>

            {/* Pagination Controls */}
            {filteredMedia.length > itemsPerPage && (
              <div className="flex justify-center items-center gap-4 mt-12">
                <button
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`p-2 rounded-lg border ${
                    currentPage === 1 
                      ? 'border-gray-700 text-gray-600 cursor-not-allowed' 
                      : 'border-gray-600 text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <ChevronLeft size={20} />
                </button>
                
                <span className="text-gray-400">
                  Page <span className="text-white font-medium">{currentPage}</span> of <span className="text-white font-medium">{totalPages}</span>
                </span>

                <button
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={`p-2 rounded-lg border ${
                    currentPage === totalPages 
                      ? 'border-gray-700 text-gray-600 cursor-not-allowed' 
                      : 'border-gray-600 text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            )}
          </>
        )}

        {/* Lightbox Modal */}
        {selectedMedia && (
          <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelectedMedia(null)}>
            <button className="absolute top-4 right-4 text-white/50 hover:text-white transition z-50">
              <X size={32} />
            </button>

            {/* Navigation Buttons */}
            <button 
              onClick={handlePrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 text-white/75 hover:text-white hover:bg-black/70 rounded-full transition z-50"
            >
              <ChevronLeft size={32} className="md:w-10 md:h-10" />
            </button>

            <button 
              onClick={handleNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 text-white/75 hover:text-white hover:bg-black/70 rounded-full transition z-50"
            >
              <ChevronRight size={32} className="md:w-10 md:h-10" />
            </button>

            <div className="max-w-5xl w-full max-h-[90vh] flex flex-col items-center relative" onClick={e => e.stopPropagation()}>
              {selectedMedia.file_type === 'video' ? (
                <VideoPlayer 
                  src={selectedMedia.file_path} 
                  autoPlay={true}
                />
              ) : (
                <img 
                  key={selectedMedia.id}
                  src={selectedMedia.file_path} 
                  alt={selectedMedia.caption} 
                  className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-2xl"
                />
              )}
              <div className="mt-4 text-center">
                <h3 className="text-xl font-bold text-white">{selectedMedia.trip_name}</h3>
                {selectedMedia.caption && <p className="text-gray-400 mt-1">{selectedMedia.caption}</p>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function VideoPlayer({ src, autoPlay = false }) {
  const videoRef = useRef(null)
  const containerRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(autoPlay)
  const [progress, setProgress] = useState(0)
  const [volume, setVolume] = useState(1)
  const [isMuted, setIsMuted] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    if (videoRef.current) {
      if (autoPlay) {
        videoRef.current.play().catch(() => setIsPlaying(false))
      }
    }
  }, [src, autoPlay])

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
      } else {
        videoRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const progress = (videoRef.current.currentTime / videoRef.current.duration) * 100
      setProgress(progress)
    }
  }

  const handleSeek = (e) => {
    const seekTime = (videoRef.current.duration / 100) * e.target.value
    videoRef.current.currentTime = seekTime
    setProgress(e.target.value)
  }

  const toggleMute = () => {
    videoRef.current.muted = !isMuted
    setIsMuted(!isMuted)
  }

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value)
    videoRef.current.volume = newVolume
    setVolume(newVolume)
    setIsMuted(newVolume === 0)
  }

  const handleSpeedChange = (speed) => {
    videoRef.current.playbackRate = speed
    setPlaybackRate(speed)
    setShowSettings(false)
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  const formatTime = (time) => {
    if (!time) return "0:00"
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`
  }

  return (
    <div ref={containerRef} className="relative group w-full max-h-[80vh] aspect-video bg-black rounded-lg overflow-hidden shadow-2xl flex items-center justify-center">
      <video
        ref={videoRef}
        src={src}
        className="w-full h-full object-contain"
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => setIsPlaying(false)}
        onClick={togglePlay}
        onContextMenu={e => e.preventDefault()}
        controlsList="nodownload"
      />
      
      {/* Controls Overlay */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4 transition-opacity duration-300 opacity-0 group-hover:opacity-100">
        {/* Progress Bar */}
        <input
          type="range"
          min="0"
          max="100"
          value={progress}
          onChange={handleSeek}
          className="w-full h-1 mb-4 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-cuckoo-red"
        />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={togglePlay} className="text-white hover:text-cuckoo-red transition">
              {isPlaying ? <Pause size={24} /> : <Play size={24} />}
            </button>
            
            <div className="flex items-center gap-2 group/vol">
              <button onClick={toggleMute} className="text-white hover:text-cuckoo-red transition">
                {isMuted || volume === 0 ? <VolumeX size={24} /> : <Volume2 size={24} />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-20 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-cuckoo-red opacity-0 group-hover/vol:opacity-100 transition-opacity"
              />
            </div>

            <span className="text-white text-sm font-medium">
              {formatTime(videoRef.current?.currentTime)} / {formatTime(videoRef.current?.duration)}
            </span>
          </div>

          <div className="flex items-center gap-4 relative">
            {/* Settings Menu */}
            <div className="relative">
              <button 
                onClick={() => setShowSettings(!showSettings)} 
                className={`text-white hover:text-cuckoo-red transition ${showSettings ? 'rotate-45 text-cuckoo-red' : ''}`}
              >
                <Settings size={24} />
              </button>
              
              {showSettings && (
                <div className="absolute bottom-full right-0 mb-2 w-48 bg-black/90 backdrop-blur-md border border-gray-800 rounded-lg overflow-hidden shadow-xl z-50">
                  <div className="p-2 border-b border-gray-800">
                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-2 px-2">Playback Speed</p>
                    <div className="grid grid-cols-2 gap-1">
                      {[0.5, 1, 1.5, 2].map(rate => (
                        <button
                          key={rate}
                          onClick={() => handleSpeedChange(rate)}
                          className={`px-2 py-1 text-sm rounded transition-colors ${playbackRate === rate ? 'bg-cuckoo-red text-white' : 'text-gray-300 hover:bg-gray-800'}`}
                        >
                          {rate}x
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="p-2">
                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-2 px-2">Quality</p>
                    <button className="w-full text-left px-2 py-1 text-sm text-cuckoo-red bg-white/5 rounded cursor-default">
                      Original (HD)
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button onClick={toggleFullscreen} className="text-white hover:text-cuckoo-red transition">
              {isFullscreen ? <Minimize size={24} /> : <Maximize size={24} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function GalleryItem({ item, onClick }) {
  const videoRef = React.useRef(null)

  // Helper to check if item is video
  const isVideo = (item) => {
    if (item.file_type === 'video') return true;
    if (!item.file_path) return false;
    const ext = item.file_path.split('.').pop().toLowerCase();
    return ['mp4', 'mov', 'avi', 'wmv', 'flv', 'webm'].includes(ext);
  }

  const handleMouseEnter = () => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => { /* Autoplay prevented - user interaction required */ });
    }
  }

  const handleMouseLeave = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }

  // For videos, we load them directly as requested
  if (isVideo(item)) {
    return (
      <div 
        className="rounded-xl overflow-hidden bg-gray-900 group relative aspect-square shadow-lg border border-gray-800 cursor-pointer"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={onClick}
      >
        <video 
          ref={videoRef}
          src={item.file_path} 
          className="w-full h-full object-cover"
          muted
          loop
          playsInline
          preload="metadata"
          controlsList="nodownload"
          onContextMenu={e => e.preventDefault()}
        />
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/90 to-transparent pointer-events-none">
          <p className="text-white font-medium truncate text-sm">{item.trip_name}</p>
          {item.caption && <p className="text-gray-400 text-xs truncate">{item.caption}</p>}
        </div>
        
        {/* Play Icon Overlay (Visible when not playing) */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none group-hover:opacity-0 transition-opacity duration-300">
          <div className="w-12 h-12 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center border border-white/20">
            <Film className="w-6 h-6 text-white" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div 
      className="rounded-xl overflow-hidden bg-gray-800 group cursor-pointer relative aspect-square"
      onClick={onClick}
    >
      <LazyImage 
        src={item.file_path} 
        alt={item.caption || 'Gallery image'} 
        className="w-full h-full"
        imgClassName="hover:scale-110 transition duration-500"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
        <p className="text-white font-medium truncate">{item.trip_name}</p>
        {item.caption && <p className="text-gray-300 text-sm truncate">{item.caption}</p>}
      </div>
    </div>
  )
}
