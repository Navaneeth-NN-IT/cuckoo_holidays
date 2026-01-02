import React from 'react'

export default function HowItWorks() {
  const steps = [
    {
      id: '01',
      title: "Choose Your Destination",
      desc: "Browse our curated packages or tell us your dream location. We have options for every type of traveler.",
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
    {
      id: '02',
      title: "Customize & Book",
      desc: "Work with our experts to tailor the itinerary. Once satisfied, secure your spot with our easy booking process.",
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      )
    },
    {
      id: '03',
      title: "Travel & Enjoy",
      desc: "Pack your bags and get ready. We handle the logistics, so you can focus on making memories.",
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    }
  ];

  return (
    <section className="py-24 bg-zinc-900 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5 bg-[url('https://www.transparenttextures.com/patterns/diagmonds-light.png')]"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-20" data-aos="fade-up">
          <h2 className="text-cuckoo-red font-bold tracking-widest uppercase mb-3 text-sm">Simple Process</h2>
          <h3 className="text-3xl md:text-5xl font-serif font-bold text-white mb-6">How It Works</h3>
          <p className="text-gray-400 max-w-2xl mx-auto">Your dream vacation is just three steps away. We've simplified the process to get you to your destination faster.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Connecting Line (Desktop) */}
          <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-transparent via-gray-700 to-transparent z-0"></div>

          {steps.map((step, index) => (
            <div key={index} data-aos="fade-up" data-aos-delay={index * 150} className="relative z-10 text-center group">
              <div className="w-24 h-24 bg-black border border-gray-800 rounded-full flex items-center justify-center mx-auto mb-8 group-hover:border-cuckoo-red transition-colors duration-300 shadow-xl relative">
                <div className="text-cuckoo-red group-hover:scale-110 transition-transform duration-300">
                  {step.icon}
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-cuckoo-red rounded-full flex items-center justify-center text-white font-bold text-sm border-4 border-zinc-900">
                  {step.id}
                </div>
              </div>
              <h4 className="text-xl font-bold text-white mb-4">{step.title}</h4>
              <p className="text-gray-400 leading-relaxed px-4">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
