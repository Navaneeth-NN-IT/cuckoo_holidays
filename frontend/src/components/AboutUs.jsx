import React from 'react'
import { Link } from 'react-router-dom'
import LazyImage from './LazyImage'

export default function AboutUs() {
  return (
    <section className="py-24 bg-zinc-900 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Image Side */}
          <div data-aos="fade-right" className="relative">
            <div className="relative rounded-3xl overflow-hidden aspect-[4/5] lg:aspect-square">
              <LazyImage 
                src="/about.jpg" 
                alt="Travelers on a mountain" 
                className="w-full h-full"
                imgClassName="hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            </div>
            {/* Floating Badge */}
            <div className="absolute -bottom-6 -right-6 bg-zinc-800 p-6 rounded-2xl border border-gray-700 shadow-xl max-w-xs hidden md:block">
              <div className="flex items-center gap-4 mb-2">
                <div className="w-12 h-12 bg-cuckoo-red/20 rounded-full flex items-center justify-center text-cuckoo-red">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">8+ Years</div>
                  <div className="text-xs text-gray-400 uppercase tracking-wider">Of Excellence</div>
                </div>
              </div>
              <p className="text-gray-400 text-sm">Creating memories that last a lifetime since 2017.</p>
            </div>
          </div>

          {/* Content Side */}
          <div data-aos="fade-left">
            <h2 className="text-cuckoo-red font-bold tracking-widest uppercase mb-3 text-sm">Who We Are</h2>
            <h3 className="text-3xl md:text-5xl font-serif font-bold text-white mb-6 leading-tight">
              Passionate About <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500">Your Adventures</span>
            </h3>
            
            <div className="space-y-6 text-gray-400 text-lg leading-relaxed">
              <p>
                At <span className="text-white font-semibold">Cuckoo Holidays</span>, we believe that travel is more than just visiting new places—it's about the stories you bring back. Since starting our journey 8 years ago, we have grown into a trusted travel partner for thousands of adventurers.
              </p>
              <p>
                We currently specialize in crafting unforgettable domestic experiences, ensuring a perfect blend of adventure, relaxation, and cultural immersion. While we don't offer international trips just yet, we are looking forward to introducing them in the future to take your adventures across borders.
              </p>
            </div>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link to="/about" className="btn-primary">
                Read Our Story
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
