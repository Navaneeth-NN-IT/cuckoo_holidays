import React, { useEffect } from 'react'
import Packages from '../components/Packages'
import { Link } from 'react-router-dom'
import AOS from 'aos';
import 'aos/dist/aos.css';
import { Helmet } from 'react-helmet-async'

export default function PackagesPage(){
  useEffect(() => {
    AOS.init({ duration: 1000 });
  }, []);

  return (
    <div className="min-h-screen bg-black">
      <Helmet>
        <title>Tour Packages - Cuckoo Holidays | Coimbatore</title>
        <meta name="description" content="Explore our wide range of tour packages including domestic and international trips, honeymoon packages, and adventure tours. Best prices guaranteed." />
        <link rel="canonical" href="https://cuckooholidays.com/packages" />
      </Helmet>
      {/* Hero Section */}
      <div className="relative pb-24 pt-8 bg-black overflow-hidden">
        <div className="absolute inset-0 bg-[url('/Packages.JPG')] bg-cover bg-center opacity-40"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black"></div>
        <div className="relative max-w-7xl mx-auto px-4 text-center">
          <div data-aos="fade-down">
            <h2 className="text-cuckoo-red font-bold tracking-[0.2em] uppercase mb-4 text-sm md:text-base">Explore the World</h2>
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-white mb-6">
              Curated <span className="text-cuckoo-red">Travel Packages</span>
            </h1>
            <p className="text-gray-300 max-w-2xl mx-auto text-lg leading-relaxed">
              Discover handcrafted travel experiences designed to create unforgettable memories. 
              From relaxing getaways to adventurous expeditions, we have it all.
            </p>
          </div>
        </div>
      </div>

      <Packages showTitle={false} transparent={true} />

      {/* CTA Section */}
      <section className="py-24 px-4 bg-black">
        <div className="max-w-5xl mx-auto">
          <div 
            data-aos="zoom-in"
            className="relative rounded-3xl overflow-hidden bg-zinc-900 border border-cuckoo-red/20 p-12 text-center"
          >
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Can't Find What You're Looking For?</h2>
              <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
                We specialize in customized itineraries. Tell us your preferences, and we'll design the perfect trip just for you.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link 
                  to="/contact" 
                  className="px-8 py-4 bg-white text-cuckoo-red font-bold rounded-full hover:bg-gray-100 transition-colors shadow-lg"
                >
                  Contact Us for Custom Plan
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
