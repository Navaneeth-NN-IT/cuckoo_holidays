import React, {useEffect, useState} from 'react'
import { Link } from 'react-router-dom'
import LazyImage from './LazyImage'

export default function Packages({ showTitle = true, transparent = false }){
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterType, setFilterType] = useState('all')
  const [maxPrice, setMaxPrice] = useState('all')
  const [query, setQuery] = useState('')

  const types = Array.from(new Set(packages.map(p=>p.type)))
  const priceOptions = ['all','5000','10000','15000','20000']

  const getImagePath = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    const cleanPath = path.startsWith('/') ? path.slice(1) : path;
    return `/backend/public/${cleanPath}`;
  }

  useEffect(()=>{
    let mounted = true
    fetch('/api/packages?public_only=1')
      .then(r=> r.json())
      .then(data=>{ 
        if(mounted) {
          // Filter only active packages
          const activePackages = data.filter(p => p.status === 'active')
          setPackages(activePackages)
        }
      })
      .catch(err=>{
        console.error('Failed to load packages from API:', err)
        if(mounted) setPackages([])
      })
      .finally(()=>{ if(mounted) setLoading(false) })
    return ()=> mounted = false
  },[])

  const filteredPackages = packages.filter(p=> 
    (filterType==='all'||p.type===filterType) && 
    (maxPrice==='all' || p.price_per_head<=Number(maxPrice)) && 
    (query==='' || p.title.toLowerCase().includes(query.toLowerCase()) || p.overview?.toLowerCase().includes(query.toLowerCase()))
  )

  return (
    <section id="packages" className={`py-24 ${transparent ? '' : 'bg-gradient-to-b from-black to-black'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {showTitle && (
        <div className="text-center mb-12">
          <h2 className="text-cuckoo-red font-bold tracking-widest uppercase mb-3 text-sm">Explore the World</h2>
          <h3 className="text-4xl md:text-5xl font-serif font-bold text-white mb-4">Our Travel Packages</h3>
          <p className="text-gray-400 max-w-2xl mx-auto">Discover handcrafted travel experiences designed to create unforgettable memories</p>
        </div>
        )}

        {/* Filters */}
        <div className="mb-10">
          <div className="flex flex-col md:flex-row gap-4 items-center mb-4">
            <div className="w-full md:flex-1 min-w-[200px]">
              <div className="relative">
                <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input 
                  value={query} 
                  onChange={e=>setQuery(e.target.value)} 
                  placeholder="Search packages..." 
                  className="w-full bg-zinc-800 border border-gray-700 text-white pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-cuckoo-red focus:ring-2 focus:ring-cuckoo-red/20 transition-all placeholder-gray-500 selection:bg-cuckoo-red selection:text-white" 
                />
              </div>
            </div>
            <div className="relative w-full md:w-auto">
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              <select 
                value={filterType} 
                onChange={e=>setFilterType(e.target.value)} 
                style={{accentColor: '#dc2626'}}
                className="w-full appearance-none bg-zinc-800 border border-gray-700 text-white pl-10 pr-10 py-3 rounded-xl focus:outline-none focus:border-cuckoo-red focus:ring-2 focus:ring-cuckoo-red/20 transition-all cursor-pointer hover:border-gray-600"
              >
                <option value="all">All Categories</option>
                {types.map(t=> <option key={t} value={t}>{t}</option>)}
              </select>
              <svg className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
            <div className="relative w-full md:w-auto">
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <select 
                value={maxPrice} 
                onChange={e=>setMaxPrice(e.target.value)}
                style={{accentColor: '#dc2626'}}
                className="w-full appearance-none bg-zinc-800 border border-gray-700 text-white pl-10 pr-10 py-3 rounded-xl focus:outline-none focus:border-cuckoo-red focus:ring-2 focus:ring-cuckoo-red/20 transition-all cursor-pointer hover:border-gray-600"
              >
                {priceOptions.map(p=> <option key={p} value={p}>{p==='all' ? 'Any Budget' : `Up to ₹${Number(p).toLocaleString()}`}</option>)}
              </select>
              <svg className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
          <div className="text-sm text-gray-400">
            Showing <span className="text-cuckoo-red font-semibold">{filteredPackages.length}</span> package{filteredPackages.length !== 1 ? 's' : ''}
          </div>
        </div>

        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cuckoo-red"></div>
            <p className="text-gray-400 mt-4">Loading amazing packages...</p>
          </div>
        )}

        {!loading && filteredPackages.length === 0 && (
          <div className="text-center py-12">
            <svg className="w-16 h-16 mx-auto text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-gray-400 text-lg">No packages found matching your criteria</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPackages.map((p, i)=> (
            <div key={p.id} data-aos="fade-up" data-aos-delay={i*100}>
              <div className="group relative rounded-2xl overflow-hidden shadow-2xl hover:shadow-cuckoo-red/30 transition-all duration-500 hover:-translate-y-2 bg-zinc-800/50 border border-gray-700 h-full flex flex-col">
                <Link to={`/packages/${p.id}`} className="flex flex-col h-full">
                  {/* Image Container */}
                  <div className="relative h-64 overflow-hidden flex-shrink-0">
                    <LazyImage 
                      src={p.media?.[0] ? getImagePath(p.media[0]) : 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80'} 
                      fallbackSrc="https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80"
                      alt={p.title} 
                      className="w-full h-full"
                      imgClassName="transform group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/20 to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-300"></div>
                    
                    {/* Type Badge */}
                    {p.type && (
                      <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
                        {p.type}
                      </div>
                    )}
                  </div>
                  
                  {/* Content */}
                  <div className="p-6 flex flex-col flex-grow">
                    <h4 className="text-white font-bold text-xl mb-3 group-hover:text-cuckoo-red transition-colors duration-300 h-14 line-clamp-2">{p.title}</h4>
                    
                    <p className="text-gray-400 text-sm mb-4 h-10 line-clamp-2">{p.overview || 'Experience an unforgettable journey'}</p>
                    
                    {/* Info Row */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-700 mt-auto">
                      <div className="flex items-center gap-2 text-gray-300 text-sm">
                        <svg className="w-4 h-4 text-cuckoo-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>{p.duration}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-gray-400 mb-1">Starting from</div>
                        <div className="text-cuckoo-red font-bold text-xl">₹{p.price_per_head?.toLocaleString()}</div>
                      </div>
                    </div>
                    
                    {/* View Details Button */}
                    <div className="mt-4">
                      <div className="w-full bg-cuckoo-red/10 group-hover:bg-cuckoo-red text-cuckoo-red group-hover:text-white font-semibold py-3 rounded-lg transition-all duration-300 text-center">
                        View Details
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
