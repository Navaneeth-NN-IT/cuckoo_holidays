import React, {useEffect, useState} from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import { Calendar, Users, CheckCircle } from 'lucide-react'
import AOS from 'aos';
import 'aos/dist/aos.css';
import { formatDate } from '../utils/dateUtils';
import { Helmet } from 'react-helmet-async'

export default function TripsPage(){
  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filterYear, setFilterYear] = useState('all')
  const [filterType, setFilterType] = useState('all')

  const years = Array.from(new Set(trips.map(t=>new Date(t.end_date).getFullYear()))).sort((a,b)=>b-a)
  const types = Array.from(new Set(trips.map(t=>t.package_type).filter(Boolean)))

  useEffect(()=>{
    AOS.init({ duration: 1000 });
    fetchCompletedTrips()
  },[])

  const fetchCompletedTrips = async () => {
    try {
      const response = await fetch('/api/trips/completed')
      const data = await response.json()
      if (data.success) {
        setTrips(data.data)
      } else {
        setError(data.error || 'Failed to fetch trips')
      }
    } catch (err) {
      setError('Error loading trips')
    } finally {
      setLoading(false)
    }
  }

  const filteredTrips = trips.filter(t=> {
    const tripYear = new Date(t.end_date).getFullYear()
    return (filterYear==='all' || String(tripYear)===String(filterYear)) && (filterType==='all' || t.package_type===filterType)
  })

  return (
    <div className="min-h-screen bg-black">
      <Helmet>
        <title>Completed Trips - Cuckoo Holidays | Coimbatore</title>
        <meta name="description" content="Browse our gallery of completed trips and happy travelers. See where we've been and get inspired for your next adventure with Cuckoo Holidays." />
        <link rel="canonical" href="https://cuckooholidays.com/trips" />
      </Helmet>
      {/* Hero Section */}
      <div className="relative pb-24 pt-8 bg-black overflow-hidden">
        <div className="absolute inset-0 bg-[url('/Trips.jpeg')] bg-cover bg-center opacity-40"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black"></div>
        <div className="relative max-w-7xl mx-auto px-4 text-center">
          <div data-aos="fade-down">
            <h2 className="text-cuckoo-red font-bold tracking-[0.2em] uppercase mb-4 text-sm md:text-base">Our Journey</h2>
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-white mb-6">
              Completed <span className="text-cuckoo-red">Trips</span>
            </h1>
            <p className="text-gray-300 max-w-2xl mx-auto text-lg leading-relaxed">
              Explore our gallery of successful journeys and happy travelers. 
              See where we've been and get inspired for your next adventure.
            </p>
          </div>
        </div>
      </div>

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Filters */}
          <div className="mb-10" data-aos="fade-up">
            <div className="flex flex-col md:flex-row gap-4 items-center mb-4">
              <div className="relative w-full md:w-auto min-w-[200px]">
                <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <select 
                  value={filterYear} 
                  onChange={e=>setFilterYear(e.target.value)} 
                  style={{accentColor: '#dc2626'}}
                  className="w-full appearance-none bg-zinc-800 border border-gray-700 text-white pl-10 pr-10 py-3 rounded-xl focus:outline-none focus:border-cuckoo-red focus:ring-2 focus:ring-cuckoo-red/20 transition-all cursor-pointer hover:border-gray-600"
                >
                  <option value="all">All Years</option>
                  {years.map(y=> <option key={y} value={y}>{y}</option>)}
                </select>
                <svg className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>

              <div className="relative w-full md:w-auto min-w-[200px]">
                <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
                <select 
                  value={filterType} 
                  onChange={e=>setFilterType(e.target.value)} 
                  style={{accentColor: '#dc2626'}}
                  className="w-full appearance-none bg-zinc-800 border border-gray-700 text-white pl-10 pr-10 py-3 rounded-xl focus:outline-none focus:border-cuckoo-red focus:ring-2 focus:ring-cuckoo-red/20 transition-all cursor-pointer hover:border-gray-600"
                >
                  <option value="all">All Trip Types</option>
                  {types.map(tt=> <option key={tt} value={tt}>{tt}</option>)}
                </select>
                <svg className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
            <div className="text-sm text-gray-400">
              Showing <span className="text-cuckoo-red font-semibold">{filteredTrips.length}</span> completed trip{filteredTrips.length !== 1 ? 's' : ''}
            </div>
          </div>

          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cuckoo-red"></div>
              <p className="text-gray-400 mt-4">Loading trips...</p>
            </div>
          )}
          
          {error && <p className="text-red-400 mb-4 text-center">{error}</p>}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredTrips.map((t, i)=> (
              <div key={t.id} data-aos="fade-up" data-aos-delay={i*100}>
                <div className="group relative rounded-2xl overflow-hidden shadow-2xl hover:shadow-cuckoo-red/30 transition-all duration-500 hover:-translate-y-2 bg-zinc-800/50 border border-gray-700 h-full flex flex-col">
                  {/* Image Container */}
                  <div className="relative h-64 overflow-hidden flex-shrink-0">
                    <img 
                      src={t.thumbnail} 
                      alt={t.trip_name} 
                      className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" 
                      onError={(e)=>{e.currentTarget.onerror=null; e.currentTarget.src='https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80'}} 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/20 to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-300"></div>
                    
                    {t.package_type && (
                      <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border border-white/10">
                        {t.package_type}
                      </div>
                    )}
                    <div className="absolute top-4 right-4 bg-green-900/90 backdrop-blur-sm text-green-300 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 border border-green-500/30">
                      <CheckCircle className="w-3 h-3" /> Completed
                    </div>
                  </div>
                  
                  {/* Content */}
                  <div className="p-6 flex flex-col flex-grow">
                    <h4 className="text-white font-bold text-xl mb-2 group-hover:text-cuckoo-red transition-colors duration-300">{t.trip_name}</h4>
                    <p className="text-gray-400 text-sm mb-4">{t.destination} — {t.total_days} Days</p>
                    
                    <div className="space-y-3 mb-6">
                      <div className="flex items-center gap-3 text-gray-300 text-sm">
                        <div className="w-8 h-8 rounded-full bg-zinc-700/50 flex items-center justify-center text-cuckoo-red">
                          <Calendar className="w-4 h-4" />
                        </div>
                        <span>{formatDate(t.start_date)} - {formatDate(t.end_date)}</span>
                      </div>
                      <div className="flex items-center gap-3 text-gray-300 text-sm">
                        <div className="w-8 h-8 rounded-full bg-zinc-700/50 flex items-center justify-center text-cuckoo-red">
                          <Users className="w-4 h-4" />
                        </div>
                        <span>{t.participant_count || 0} travelers joined</span>
                      </div>
                    </div>

                    {/* Info Row */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-700 mt-auto">
                      <div className="text-right w-full">
                        <div className="text-xs text-gray-400 mb-1">Trip Cost</div>
                        {t.cost_per_person ? (
                          <div className="text-cuckoo-red font-bold text-xl">
                            ₹{Math.round(parseFloat(t.cost_per_person)).toLocaleString()}
                            <span className="text-xs text-gray-400 font-normal ml-1">/person</span>
                          </div>
                        ) : t.price_per_head ? (
                          <div className="text-cuckoo-red font-bold text-xl">
                            ₹{Math.round(parseFloat(t.price_per_head)).toLocaleString()}
                            <span className="text-xs text-gray-400 font-normal ml-1">/person</span>
                          </div>
                        ) : (
                          <div className="text-gray-400 text-sm">Custom pricing</div>
                        )}
                      </div>
                    </div>
                    
                    {/* Buttons */}
                    <div className="mt-6 grid grid-cols-2 gap-3">
                      <Link 
                        to={`/trips/${t.id}`} 
                        className="px-4 py-2 bg-zinc-700 hover:bg-zinc-600 text-white text-sm font-semibold rounded-lg transition-colors text-center"
                      >
                        View Details
                      </Link>
                      <a 
                        href={`https://wa.me/?text=I%20want%20to%20plan%20a%20similar%20trip%20to%20${encodeURIComponent(t.destination || t.trip_name)}`} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="px-4 py-2 bg-cuckoo-red hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors text-center"
                      >
                        Plan Similar
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {!loading && filteredTrips.length === 0 && (
            <div className="text-center py-12 bg-zinc-800/30 rounded-3xl border border-gray-800">
              <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-gray-600" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">No Completed Trips Found</h3>
              <p className="text-gray-400 mb-6">Try adjusting your filters or check back later.</p>
              <Link to="/packages" className="px-6 py-3 bg-cuckoo-red text-white font-bold rounded-full hover:bg-red-700 transition-colors">
                View Available Packages
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 bg-black border-t border-zinc-800">
        <div className="max-w-5xl mx-auto">
          <div 
            data-aos="zoom-in"
            className="relative rounded-3xl overflow-hidden bg-zinc-900 border border-cuckoo-red/20 p-12 text-center"
          >
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Inspired by these journeys?</h2>
              <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
                Let's create your own success story. Whether it's a college trip, corporate retreat, or family vacation, we make it happen.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link 
                  to="/contact" 
                  className="px-8 py-4 bg-white text-cuckoo-red font-bold rounded-full hover:bg-gray-100 transition-colors shadow-lg"
                >
                  Start Planning Today
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
