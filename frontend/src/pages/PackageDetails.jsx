import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import Reveal from '../components/Reveal'

export default function PackageDetails(){
  const { id } = useParams()
  const [pkg, setPkg] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [selectedImage, setSelectedImage] = useState(0)

  useEffect(()=>{
    let mounted = true
    fetch(`/api/packages/${id}`)
      .then(r=> r.json())
      .then(data=>{
        if(!mounted) return
        setPkg(data)
      })
      .catch(err=>{
        console.error('Failed to load package:', err)
        setPkg(null)
      })
      .finally(()=> setLoading(false))
    return ()=> mounted = false
  },[id])

  if(loading) return (
    <section className="py-24">
      <div className="max-w-4xl mx-auto px-4 text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cuckoo-red"></div>
        <p className="text-gray-400 mt-4">Loading package details...</p>
      </div>
    </section>
  )
  
  if(!pkg) return (
    <section className="py-24">
      <div className="max-w-4xl mx-auto px-4 text-center">
        <svg className="w-16 h-16 mx-auto text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h2 className="text-2xl font-bold mb-2">Package not found</h2>
        <p className="text-gray-400 mb-6">The package you're looking for doesn't exist.</p>
        <Link to="/packages" className="btn-primary inline-block">Browse Packages</Link>
      </div>
    </section>
  )

  return (
    <section className="pb-12 min-h-screen">
      {/* Hero Section with Image Gallery */}
      <div className="relative h-[60vh] mb-8">
        {pkg.media && pkg.media.length > 0 ? (
          <>
            <img 
              src={pkg.media[selectedImage]?.url ? `/backend/public/${pkg.media[selectedImage].url}` : 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1920&q=80'} 
              alt={pkg.title} 
              className="w-full h-full object-cover"
              onError={(e)=>{e.currentTarget.onerror=null; e.currentTarget.src='https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1920&q=80'}}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
            
            {/* Thumbnail Gallery */}
            {pkg.media.length > 1 && (
              <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-2 z-10">
                {pkg.media.map((m, i)=> (
                  <button
                    key={i}
                    onClick={()=>setSelectedImage(i)}
                    className={`w-20 h-16 rounded-lg overflow-hidden border-2 transition-all ${selectedImage === i ? 'border-cuckoo-red scale-110' : 'border-white/50 opacity-60 hover:opacity-100'}`}
                  >
                    <img src={m.url ? `/backend/public/${m.url}` : 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=200&q=80'} alt={`Thumbnail ${i+1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
            
            {/* Title Overlay */}
            <div className="absolute bottom-20 left-0 right-0 px-4">
              <div className="max-w-7xl mx-auto">
                <Link to="/packages" className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-4 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back to Packages
                </Link>
                <h1 className="text-4xl md:text-6xl font-serif font-bold text-white mb-4">{pkg.title}</h1>
                <div className="flex flex-wrap gap-4 text-white/90">
                  <span className="flex items-center gap-2 bg-black/40 backdrop-blur-sm px-4 py-2 rounded-full">
                    <svg className="w-5 h-5 text-cuckoo-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {pkg.duration}
                  </span>
                  {pkg.type && (
                    <span className="flex items-center gap-2 bg-black/40 backdrop-blur-sm px-4 py-2 rounded-full">
                      <svg className="w-5 h-5 text-cuckoo-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                      </svg>
                      {pkg.type}
                    </span>
                  )}
                  {pkg.destination && (
                    <span className="flex items-center gap-2 bg-black/40 backdrop-blur-sm px-4 py-2 rounded-full">
                      <svg className="w-5 h-5 text-cuckoo-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {pkg.destination}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-zinc-900 to-black flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-4xl md:text-6xl font-serif font-bold text-white mb-4">{pkg.title}</h1>
            </div>
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Tab Navigation */}
            <div className="flex gap-2 mb-6 border-b border-gray-700 overflow-x-auto pb-2 scrollbar-hide">
              {['overview', 'highlights', 'inclusions', 'exclusions'].map(tab => (
                <button
                  key={tab}
                  onClick={()=>setActiveTab(tab)}
                  className={`px-6 py-3 font-semibold capitalize transition-colors whitespace-nowrap ${
                    activeTab === tab 
                      ? 'text-cuckoo-red border-b-2 border-cuckoo-red' 
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <Reveal>
              <div className="bg-zinc-800/30 rounded-2xl p-8 border border-gray-700">
                {activeTab === 'overview' && (
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                      <svg className="w-6 h-6 text-cuckoo-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Package Overview
                    </h3>
                    <p className="text-gray-300 leading-relaxed text-lg">
                      {pkg.description || pkg.overview || pkg.highlights?.[0] || 'Experience an unforgettable journey with this amazing package.'}
                    </p>
                  </div>
                )}

                {activeTab === 'highlights' && pkg.highlights && pkg.highlights.length > 0 && (
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                      <svg className="w-6 h-6 text-cuckoo-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Package Highlights
                    </h3>
                    <div className="space-y-3">
                      {pkg.highlights.map((h,i)=> (
                        <div key={i} className="flex items-start gap-3 p-3 rounded-lg hover:bg-zinc-700/50 transition-colors">
                          <svg className="w-5 h-5 text-cuckoo-red mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          <span className="text-gray-300">{h}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'inclusions' && pkg.inclusions && pkg.inclusions.length > 0 && (
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                      <svg className="w-6 h-6 text-cuckoo-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      What's Included
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {pkg.inclusions.map((inc,i)=> (
                        <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-green-900/10 border border-green-700/30 hover:border-green-600/50 transition-colors">
                          <svg className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span className="text-gray-300 text-sm">{inc}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'exclusions' && pkg.exclusions && pkg.exclusions.length > 0 && (
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                      <svg className="w-6 h-6 text-cuckoo-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      What's Not Included
                    </h3>
                    <div className="space-y-3">
                      {pkg.exclusions.map((exc,i)=> (
                        <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-red-900/10 border border-red-700/30">
                          <svg className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          <span className="text-gray-300">{exc}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Reveal>
          </div>

          {/* Sidebar - Booking Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <Reveal>
                <div className="bg-gradient-to-br from-zinc-800 to-zinc-900 rounded-2xl p-6 border border-gray-700 shadow-2xl">
                  <div className="text-center mb-6">
                    <div className="text-sm text-gray-400 uppercase tracking-wider mb-2">Starting From</div>
                    <div className="text-5xl font-bold text-cuckoo-red mb-1">₹{pkg.price_per_head?.toLocaleString()}</div>
                    <div className="text-gray-400 text-sm">per person</div>
                  </div>

                  <div className="space-y-4 mb-6">
                    <div className="flex items-center gap-3 p-3 bg-zinc-700/50 rounded-lg">
                      <svg className="w-5 h-5 text-cuckoo-red flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <div>
                        <div className="text-xs text-gray-400">Duration</div>
                        <div className="text-white font-semibold">{pkg.duration}</div>
                      </div>
                    </div>
                    
                    {pkg.minimum_pax && (
                      <div className="flex items-center gap-3 p-3 bg-zinc-700/50 rounded-lg">
                        <svg className="w-5 h-5 text-cuckoo-red flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <div>
                          <div className="text-xs text-gray-400">Minimum Group</div>
                          <div className="text-white font-semibold">{pkg.minimum_pax} people</div>
                        </div>
                      </div>
                    )}
                  </div>

                  <a 
                    href={`https://wa.me/917373825020?text=Hi! I'm interested in the ${encodeURIComponent(pkg.title)} package. Can you provide more details?`} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-lg transition-all duration-300 shadow-lg hover:shadow-green-600/50 flex items-center justify-center gap-2 mb-3"
                  >
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                    Enquire on WhatsApp
                  </a>

                  <div className="text-center text-gray-400 text-sm mb-3">or</div>

                  <a 
                    href="tel:+917373825020" 
                    className="w-full bg-cuckoo-red hover:bg-red-700 text-white font-bold py-4 rounded-lg transition-all duration-300 shadow-lg hover:shadow-cuckoo-red/50 flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    Call +91 73738 25020
                  </a>

                  <div className="mt-6 p-4 bg-zinc-700/30 rounded-lg border border-gray-600">
                    <div className="flex items-start gap-2 text-sm text-gray-300">
                      <svg className="w-5 h-5 text-cuckoo-red mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div>
                        <div className="font-semibold text-white mb-1">Quick Response</div>
                        Our travel experts typically respond within 2 hours during business hours.
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
