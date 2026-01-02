import React, {useEffect, useState, useRef} from 'react'
import Hero from '../components/Hero'
import About from '../components/About'
import AboutUs from '../components/AboutUs'
import HowItWorks from '../components/HowItWorks'
import Testimonials from '../components/Testimonials'
import Packages from '../components/Packages'
import Contact from '../components/Contact'
import Reveal from '../components/Reveal'
import NarrativeSection from '../components/NarrativeSection'
import MarqueeSection from '../components/MarqueeSection'
import TransportSection from '../components/TransportSection'
import MediaServiceSection from '../components/MediaServiceSection'
import ActiveTripShortcut from '../components/ActiveTripShortcut'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ReviewModal from '../components/ReviewModal'
import { Helmet } from 'react-helmet-async'

function Counter({ end, duration = 2000, suffix = '' }) {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    
    if (ref.current) {
      observer.observe(ref.current);
    }
    
    return () => observer.disconnect();
  }, []);
  
  useEffect(() => {
    if (!isVisible) return;
    
    let startTime;
    let animationFrame;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const percentage = Math.min(progress / duration, 1);
      
      // Ease out quart
      const ease = 1 - Math.pow(1 - percentage, 4);
      
      setCount(Math.floor(ease * end));
      
      if (progress < duration) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [isVisible, end, duration]);

  return <span ref={ref}>{count}{suffix}</span>;
}

function StatsSection() {
  const stats = [
    { label: 'Happy Travelers', value: 35000, suffix: '+' },
    { label: 'Destinations', value: 50, suffix: '+' },
    { label: 'Completed Trips', value: 2500, suffix: '+' },
    { label: 'Years Experience', value: 8, suffix: '+' },
  ]

  return (
    <div className="py-10 bg-zinc-900/50 border-y border-white/5 backdrop-blur-sm relative z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, idx) => (
            <div key={idx} data-aos="fade-up" data-aos-delay={idx * 100} className="text-center transform hover:scale-105 transition-transform duration-300">
              <div className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 mb-1">
                <Counter end={stat.value} suffix={stat.suffix} />
              </div>
              <div className="text-xs md:text-sm text-cuckoo-red uppercase tracking-wider font-semibold">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function FeaturedSections(){
  const [packages, setPackages] = useState([])

  useEffect(()=>{
    fetch('/api/packages')
      .then(r=>r.json())
      .then(d=>{
        // Filter active packages and take first 3
        const activePackages = d.filter(p => p.status === 'active').slice(0, 3)
        setPackages(activePackages)
      })
      .catch(err=>{
        console.error('Failed to load packages:', err)
        setPackages([])
      })
    
  },[])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <section className="py-20 md:py-32">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-6" data-aos="fade-up">
          <div className="max-w-2xl">
            <h2 className="text-cuckoo-red font-bold tracking-widest uppercase mb-3 text-sm">Curated Experiences</h2>
            <h3 className="text-3xl md:text-5xl font-serif font-bold text-white leading-tight">Featured Destinations</h3>
          </div>
          <Link to="/packages" className="hidden md:inline-flex items-center gap-2 text-white hover:text-cuckoo-red transition-colors group">
            View All Packages
            <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {packages.map((p, idx)=> (
            <div key={p.id} data-aos="fade-up" data-aos-delay={idx * 100}>
              <Link to={`/packages/${p.id}`} className="group block relative h-[450px] rounded-3xl overflow-hidden shadow-2xl hover:shadow-cuckoo-red/20 transition-all duration-500">
                <div className="absolute inset-0">
                  <img 
                    src={p.media?.[0] ? `/backend/public/${p.media[0]}` : 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80'} 
                    alt={p.title} 
                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-1000" 
                    onError={(e)=>{e.currentTarget.onerror=null; e.currentTarget.src='https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80'}} 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500"></div>
                </div>
                
                {/* Price Badge */}
                <div className="absolute top-6 right-6 bg-white/10 backdrop-blur-md border border-white/20 text-white px-4 py-2 rounded-full font-bold text-sm shadow-lg group-hover:bg-cuckoo-red group-hover:border-cuckoo-red transition-colors duration-300">
                  ₹{p.price_per_head?.toLocaleString()}
                </div>
                
                {/* Content */}
                <div className="absolute bottom-0 left-0 right-0 p-8 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                  <div className="mb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100 text-cuckoo-red font-bold text-sm tracking-wider uppercase">
                    {p.duration} Trip
                  </div>
                  <h4 className="text-white font-serif font-bold text-2xl md:text-3xl mb-3 leading-tight">{p.title}</h4>
                  <div className="flex items-center gap-4 text-gray-300 text-sm opacity-80 group-hover:opacity-100 transition-opacity">
                    {p.type && (
                      <span className="flex items-center gap-2 bg-black/30 px-3 py-1 rounded-full backdrop-blur-sm">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                        </svg>
                        {p.type}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
        
        <div className="mt-12 text-center md:hidden" data-aos="fade-up">
          <Link to="/packages" className="btn-primary w-full justify-center">
            View All Packages
          </Link>
        </div>
      </section>
    </div>
  )
}

export default function Home(){
  const { user } = useAuth()
  const [reviewTrip, setReviewTrip] = useState(null)
  const [showReviewModal, setShowReviewModal] = useState(false)

  useEffect(() => {
    if (user) {
      fetch(`/api/auth/user/${user.id}/trips`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data) {
          // Find first completed trip that hasn't been reviewed
          const unreviewedTrip = data.data.find(t => 
            t.status === 'completed' && !t.has_reviewed
          )
          if (unreviewedTrip) {
            setReviewTrip(unreviewedTrip)
            setShowReviewModal(true)
          }
        }
      })
      .catch(err => console.error('Error checking for unreviewed trips:', err))
    }
  }, [user])

  const handleReviewSuccess = () => {
    setShowReviewModal(false)
    setReviewTrip(null)
  }

  return (
    <div className="bg-black min-h-screen">
      <Helmet>
        <title>Cuckoo Holidays - Coimbatore | Premier Travel Agency</title>
        <meta name="description" content="Cuckoo Holidays - Coimbatore's premier travel agency offering domestic and international tour packages, college trips, corporate travel, and honeymoon packages." />
        <link rel="canonical" href="https://cuckooholidays.com/" />
      </Helmet>
      <Hero />
      <MarqueeSection />
      <AboutUs />
      <StatsSection />
      <NarrativeSection />
      <About />
      <FeaturedSections />
      <HowItWorks />
      <TransportSection />
      <MediaServiceSection />
      <Testimonials />
      
      {/* CTA Section */}
      <div className="relative py-24 bg-zinc-900">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-3xl md:text-5xl font-serif font-bold text-white mb-6">Ready to Start Your Adventure?</h2>
          <p className="text-gray-400 text-lg mb-10 max-w-2xl mx-auto">Explore our full range of packages and find the perfect trip for you and your loved ones.</p>
          <Link to="/packages" className="inline-flex items-center gap-2 bg-white text-black hover:bg-gray-200 font-bold px-8 py-4 rounded-full transition-all duration-300 shadow-lg hover:scale-105">
            Browse All Packages
          </Link>
        </div>
      </div>
      <Contact />
      <ActiveTripShortcut />
      
      {reviewTrip && (
        <ReviewModal 
          isOpen={showReviewModal}
          onClose={() => setShowReviewModal(false)}
          tripId={reviewTrip.id}
          onSuccess={handleReviewSuccess}
        />
      )}
    </div>
  )
}
