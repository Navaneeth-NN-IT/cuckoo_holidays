import React from 'react'
import { Link } from 'react-router-dom'
import LazyImage from './LazyImage'

export default function MediaServiceSection() {
  return (
    <section className="py-24 bg-zinc-900 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          {/* Image Side */}
          <div data-aos="fade-right" className="relative">
            <div className="relative rounded-3xl overflow-hidden aspect-square sm:aspect-video lg:aspect-square group">
              <LazyImage 
                src="/photo.jpeg" 
                alt="Capturing moments" 
                className="w-full h-full"
                imgClassName="group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
              
              {/* Floating Badge */}
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-8 sm:left-8 sm:right-8">
                <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 sm:p-6 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-cuckoo-red rounded-full flex items-center justify-center text-white flex-shrink-0">
                      <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-cuckoo-red font-bold text-xs uppercase tracking-wider mb-1">Complimentary</p>
                      <h4 className="text-white font-bold text-base sm:text-lg">Professional Coverage</h4>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Decorative Elements */}
            <div className="absolute -top-10 -left-10 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl -z-10"></div>
            <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-cuckoo-red/10 rounded-full blur-3xl -z-10"></div>
          </div>

          {/* Content Side */}
          <div data-aos="fade-left">
            <h2 className="text-cuckoo-red font-bold tracking-widest uppercase mb-3 text-sm">Memories on Us</h2>
            <h3 className="text-3xl md:text-5xl font-serif font-bold text-white mb-6 leading-tight">
              We Capture <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500">Every Moment</span>
            </h3>
            
            <div className="space-y-6 text-gray-400 text-lg leading-relaxed mb-8">
              <p>
                Live in the moment and let us handle the memories. We believe that you shouldn't view your entire trip through a phone screen. That's why we offer complimentary professional photography and videography services with every package.
              </p>
              <p>
                Our team is equipped with the latest gear to capture cinematic footage of your adventures, ensuring you have high-quality memories to look back on forever.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
              <div className="bg-black/30 p-4 rounded-xl border border-white/5 hover:border-cuckoo-red/30 transition-colors">
                <div className="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center text-cuckoo-red mb-3">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <h4 className="text-white font-bold mb-1">Insta360 Coverage</h4>
                <p className="text-sm text-gray-500">Immersive 360° videos that capture the entire scene.</p>
              </div>

              <div className="bg-black/30 p-4 rounded-xl border border-white/5 hover:border-cuckoo-red/30 transition-colors">
                <div className="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center text-cuckoo-red mb-3">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
                <h4 className="text-white font-bold mb-1">iPhone Videography</h4>
                <p className="text-sm text-gray-500">Cinematic 4K reels perfect for your social media.</p>
              </div>
            </div>

            <Link to="/gallery" className="inline-flex items-center gap-2 text-white hover:text-cuckoo-red transition-colors group font-bold">
              View Our Gallery
              <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>

        </div>
      </div>
    </section>
  )
}
