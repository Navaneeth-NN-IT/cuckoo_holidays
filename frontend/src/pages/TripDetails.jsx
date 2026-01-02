import React, { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { MapPin, Calendar, Users, Hotel, Image as ImageIcon, Star, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { formatDate } from '../utils/dateUtils'

export default function TripDetails(){
  const { id } = useParams()
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [trip, setTrip] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedMedia, setSelectedMedia] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 6

  useEffect(()=>{
    fetchTripDetails()
  },[id])

  useEffect(() => {
    if (!authLoading && user && trip) {
      checkMembership()
    }
  }, [user, trip, authLoading])

  const checkMembership = async () => {
    try {
      const res = await fetch(`/api/users/trips/${id}/members`)
      const data = await res.json()
      if (data.success) {
        const isMember = data.data.some(m => m.id === user.id)
        if (isMember) {
          navigate(`/user/trips/${id}`)
        }
      }
    } catch (e) {
      console.error('Error checking membership', e)
    }
  }

  const fetchTripDetails = async () => {
    try {
      const response = await fetch(`/api/trips/${id}/public`)
      const data = await response.json()
      if (data.success) {
        setTrip(data.data)
      } else {
        setError(data.error || 'Trip not found')
      }
    } catch (err) {
      setError('Error loading trip details')
    } finally {
      setLoading(false)
    }
  }

  const handlePrev = (e) => {
    e && e.stopPropagation()
    if (!trip || !trip.media) return
    const currentIndex = trip.media.findIndex(m => m.id === selectedMedia.id)
    const prevIndex = (currentIndex - 1 + trip.media.length) % trip.media.length
    setSelectedMedia(trip.media[prevIndex])
  }

  const handleNext = (e) => {
    e && e.stopPropagation()
    if (!trip || !trip.media) return
    const currentIndex = trip.media.findIndex(m => m.id === selectedMedia.id)
    const nextIndex = (currentIndex + 1) % trip.media.length
    setSelectedMedia(trip.media[nextIndex])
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
  }, [selectedMedia, trip])

  if(loading) return <section className="pb-24 pt-8"><div className="max-w-4xl mx-auto px-4 text-center text-gray-400">Loading trip details...</div></section>
  if(error) return <section className="pb-24 pt-8"><div className="max-w-4xl mx-auto px-4 text-center"><h2 className="text-2xl font-bold mb-4 text-red-400">Trip Not Found</h2><p className="text-gray-400 mb-6">{error}</p><Link to="/trips" className="btn-primary inline-block">View All Trips</Link></div></section>
  if(!trip) return <section className="pb-24 pt-8"><div className="max-w-4xl mx-auto px-4 text-center"><h2 className="text-2xl font-bold mb-4">Trip Not Available</h2><p className="text-gray-400 mb-6">This trip is not available for public viewing.</p><Link to="/trips" className="btn-primary inline-block">View All Trips</Link></div></section>

  return (
    <section className="pb-24 pt-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-6"><Link to="/trips" className="text-sm text-gray-300 hover:text-white flex items-center gap-2">← Back to trips</Link></div>
        
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4 text-white">{trip.trip_name}</h1>
          <div className="flex flex-wrap gap-6 text-gray-300">
            <div className="flex items-center gap-2"><MapPin className="w-5 h-5 text-cuckoo-red" /> {trip.destination || trip.package_destination}</div>
            <div className="flex items-center gap-2"><Calendar className="w-5 h-5 text-cuckoo-red" /> {formatDate(trip.start_date)} - {formatDate(trip.end_date)}</div>
            <div className="flex items-center gap-2"><Users className="w-5 h-5 text-cuckoo-red" /> {trip.participant_count || 0} Travelers</div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Left Column: Media & Itinerary */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* Hero Image / Gallery Preview */}
            <div className="rounded-2xl overflow-hidden bg-gray-800 aspect-video relative group">
              {trip.thumbnail ? (
                <img src={trip.thumbnail} alt={trip.trip_name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-500">No cover image</div>
              )}
              {trip.media && trip.media.length > 0 && (
                <div className="absolute bottom-4 right-4 bg-black/70 backdrop-blur px-4 py-2 rounded-full text-sm text-white flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" /> {trip.media.length} Photos
                </div>
              )}
            </div>

            {/* Places Visited */}
            {trip.places && trip.places.length > 0 && (
              <div>
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <MapPin className="text-cuckoo-red" /> Places Visited
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {trip.places.sort((a, b) => a.day_number - b.day_number).map((place, i) => (
                    <div key={i} className="p-5 rounded-xl bg-gray-800/50 border border-gray-700 hover:border-cuckoo-red/50 transition">
                      <div className="flex justify-between items-start mb-2">
                        <div className="font-bold text-lg text-white">{place.place_name}</div>
                        <span className="text-xs font-bold bg-cuckoo-red text-white px-2 py-1 rounded">Day {place.day_number}</span>
                      </div>
                      {place.notes && <p className="text-gray-400 text-sm mt-2">{place.notes}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Gallery Grid */}
            {trip.media && trip.media.length > 0 && (
              <div>
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <ImageIcon className="text-cuckoo-red" /> Trip Gallery ({trip.media.length})
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {trip.media.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((media, i) => (
                    <div 
                      key={media.id || i} 
                      className="aspect-square rounded-lg overflow-hidden bg-gray-800 relative cursor-pointer group"
                      onClick={() => setSelectedMedia(media)}
                    >
                      {media.media_type === 'video' ? (
                        <video src={`${media.file_path}#t=0.1`} className="w-full h-full object-cover" preload="metadata" />
                      ) : (
                        <img 
                          src={media.file_path} 
                          alt="Trip memory" 
                          className="w-full h-full object-cover group-hover:scale-110 transition duration-500" 
                          onError={(e)=>{
                            e.currentTarget.onerror=null; 
                            e.currentTarget.src='https://placehold.co/600x400/1f2937/ef4444?text=Image+Error';
                          }} 
                        />
                      )}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition duration-300" />
                    </div>
                  ))}
                </div>

                {/* Pagination Controls */}
                {trip.media.length > itemsPerPage && (
                  <div className="flex justify-center items-center gap-4 mt-8">
                    <button 
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="p-2 bg-gray-800 text-white rounded-full disabled:opacity-30 hover:bg-gray-700 transition"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <span className="text-gray-400 text-sm">
                      Page {currentPage} of {Math.ceil(trip.media.length / itemsPerPage)}
                    </span>
                    <button 
                      onClick={() => setCurrentPage(p => Math.min(Math.ceil(trip.media.length / itemsPerPage), p + 1))}
                      disabled={currentPage === Math.ceil(trip.media.length / itemsPerPage)}
                      className="p-2 bg-gray-800 text-white rounded-full disabled:opacity-30 hover:bg-gray-700 transition"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Accommodation & Reviews */}
          <div className="space-y-12">
            
            {/* Accommodation */}
            {trip.accommodation && trip.accommodation.length > 0 && (
              <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
                  <Hotel className="text-cuckoo-red" /> Stays
                </h3>
                <div className="space-y-6">
                  {trip.accommodation.map((hotel, i) => (
                    <div key={i} className="border-b border-gray-800 last:border-0 pb-4 last:pb-0">
                      <div className="font-bold text-white text-lg mb-1">{hotel.hotel_name}</div>
                      <div className="text-sm text-gray-400 mb-2">{hotel.room_type} • {hotel.rooms_count} Rooms</div>
                      {hotel.notes && <div className="text-xs text-gray-500 italic">{hotel.notes}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews */}
            {trip.reviews && trip.reviews.length > 0 && (
              <div>
                <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
                  <Star className="text-cuckoo-red" /> Traveler Reviews
                </h3>
                <div className="space-y-4">
                  {trip.reviews.map((review, i) => (
                    <div key={i} className="bg-gray-800/30 p-5 rounded-xl border border-gray-700">
                      <div className="flex justify-between items-start mb-3">
                        <div className="font-bold text-white">{review.user_name || 'Traveler'}</div>
                        <div className="flex text-cuckoo-red text-sm">
                          {[...Array(5)].map((_, starI) => (
                            <span key={starI} className={starI < review.rating ? 'fill-current' : 'text-gray-600'}>★</span>
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-300 text-sm italic">"{review.review}"</p>
                      <div className="text-xs text-gray-500 mt-3 text-right">{formatDate(review.created_at)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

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
            {selectedMedia.media_type === 'video' ? (
              <video 
                key={selectedMedia.id}
                src={selectedMedia.file_path} 
                controls 
                autoPlay 
                className="max-w-full max-h-[80vh] rounded-lg shadow-2xl"
              />
            ) : (
              <img 
                key={selectedMedia.id}
                src={selectedMedia.file_path} 
                alt="Trip memory" 
                className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-2xl"
              />
            )}
          </div>
        </div>
      )}
    </section>
  )
}