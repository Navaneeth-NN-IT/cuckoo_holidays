import React from 'react'

export default function About(){
  return (
  <section id="about" className="py-24 bg-black relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-64 h-64 bg-cuckoo-red/5 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl animate-float delay-700"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <div data-aos="fade-up">
          <h2 className="text-cuckoo-red font-bold tracking-widest uppercase mb-3 text-sm">The Cuckoo Advantage</h2>
          <h3 className="text-3xl md:text-5xl font-serif font-bold text-white mb-6">Why Choose Us?</h3>
          <div className="w-24 h-1 bg-gradient-to-r from-transparent via-cuckoo-red to-transparent mx-auto mt-4 rounded-full opacity-80"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
          <div data-aos="fade-up" className="group p-8 rounded-3xl bg-zinc-900/50 border border-white/5 hover:border-cuckoo-red/30 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-cuckoo-red/10">
            <div className="w-20 h-20 bg-zinc-800/50 rounded-2xl flex items-center justify-center mb-8 mx-auto group-hover:bg-cuckoo-red/10 transition-colors duration-500">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-gray-300 group-hover:text-cuckoo-red transition-colors duration-500">
                <path d="M12 21s-6-5.686-6-10a6 6 0 1 1 12 0c0 4.314-6 10-6 10z" stroke="currentColor"/>
                <circle cx="12" cy="11" r="2.5" fill="currentColor" />
              </svg>
            </div>
            <h4 className="text-xl font-bold mb-4 text-white group-hover:text-cuckoo-red transition-colors">Expert Itinerary Planning</h4>
            <p className="text-gray-400 leading-relaxed">Customized travel plans designed by experts who know the routes, hidden gems, and best timings for every destination.</p>
          </div>

          <div data-aos="fade-up" data-aos-delay="100" className="group p-8 rounded-3xl bg-zinc-900/50 border border-white/5 hover:border-cuckoo-red/30 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-cuckoo-red/10">
            <div className="w-20 h-20 bg-zinc-800/50 rounded-2xl flex items-center justify-center mb-8 mx-auto group-hover:bg-cuckoo-red/10 transition-colors duration-500">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-gray-300 group-hover:text-cuckoo-red transition-colors duration-500">
                <rect x="2" y="7" width="20" height="12" rx="2" ry="2" stroke="currentColor" />
                <path d="M16 12a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" fill="currentColor"/>
              </svg>
            </div>
            <h4 className="text-xl font-bold mb-4 text-white group-hover:text-cuckoo-red transition-colors">Affordable Packages</h4>
            <p className="text-gray-400 leading-relaxed">Luxury doesn't always have to be expensive. We offer the best value for your budget without compromising on quality or comfort.</p>
          </div>

          <div data-aos="fade-up" data-aos-delay="200" className="group p-8 rounded-3xl bg-zinc-900/50 border border-white/5 hover:border-cuckoo-red/30 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-cuckoo-red/10">
            <div className="w-20 h-20 bg-zinc-800/50 rounded-2xl flex items-center justify-center mb-8 mx-auto group-hover:bg-cuckoo-red/10 transition-colors duration-500">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-gray-300 group-hover:text-cuckoo-red transition-colors duration-500">
                <path d="M3 13a9 9 0 0 1 18 0v4a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3" stroke="currentColor" />
                <path d="M7 13v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1" stroke="currentColor" />
              </svg>
            </div>
            <h4 className="text-xl font-bold mb-4 text-white group-hover:text-cuckoo-red transition-colors">24/7 Live Support</h4>
            <p className="text-gray-400 leading-relaxed">Never feel lost. Our dedicated support team is just a call away throughout your entire journey to ensure a smooth experience.</p>
          </div>

        </div>
      </div>
    </section>
  )
}
