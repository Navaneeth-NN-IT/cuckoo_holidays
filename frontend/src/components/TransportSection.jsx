import React from 'react'
import { Link } from 'react-router-dom'
import LazyImage from './LazyImage'

export default function TransportSection() {
  return (
    <section className="py-24 bg-black relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          {/* Content Side */}
          <div data-aos="fade-right" className="order-2 lg:order-1">
            <h2 className="text-cuckoo-red font-bold tracking-widest uppercase mb-3 text-sm">Travel in Style</h2>
            <h3 className="text-3xl md:text-5xl font-serif font-bold text-white mb-6 leading-tight">
              Premium <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500">Transport Partners</span>
            </h3>
            
            <div className="space-y-6 text-gray-400 text-lg leading-relaxed mb-8">
              <p>
                The journey is just as important as the destination. At Cuckoo Holidays, we understand that a comfortable ride sets the tone for a great trip. That's why we have established strong connections with top-tier transport providers across the country.
              </p>
              <p>
                Whether you need a luxury Volvo bus for a large group, a spacious Tempo Traveller for a family reunion, or a premium sedan for a private getaway, we have you covered. Our fleet partners prioritize safety, cleanliness, and punctuality, ensuring you arrive refreshed and ready to explore.
              </p>
            </div>

            <ul className="space-y-4">
              {[
                "Luxury Multi-axle Volvo Buses",
                "Spacious Tempo Travellers (12-26 Seater)",
                "Premium Sedans & SUVs",
                "Experienced & Verified Drivers"
              ].map((item, index) => (
                <li key={index} className="flex items-center gap-3 text-gray-300">
                  <div className="w-6 h-6 rounded-full bg-cuckoo-red/20 flex items-center justify-center text-cuckoo-red flex-shrink-0">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Image Side */}
          <div data-aos="fade-left" className="relative order-1 lg:order-2">
            <div className="relative p-4">
              {/* Decorative Border Frame */}
              <div className="absolute inset-0 border-2 border-cuckoo-red/30 rounded-[2.5rem] transform rotate-2"></div>
              <div className="absolute inset-0 border-2 border-white/10 rounded-[2.5rem] transform -rotate-2"></div>
              
              {/* Main Image Container */}
              <div className="relative rounded-3xl overflow-hidden aspect-video lg:aspect-[4/3] shadow-2xl group">
                <LazyImage 
                  src="/transport1.png" 
                  alt="Luxury Transport Bus" 
                  className="w-full h-full"
                  imgClassName="group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
