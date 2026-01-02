import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { Helmet } from 'react-helmet-async'

export default function Services() {
  useEffect(() => {
    AOS.init({ duration: 1000 });
  }, []);

  const services = [
    {
      title: 'Domestic Tours',
      description: 'Explore the diverse landscapes and cultures of India. From the Himalayas to Kerala backwaters, we curate the perfect domestic getaways.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
    {
      title: 'College IV Trips',
      description: 'Educational and fun-filled Industrial Visits tailored for students. Safe, affordable, and packed with learning experiences.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      )
    },
    {
      title: 'Corporate Trips',
      description: 'Team building retreats, conferences, and leisure trips for corporate groups. Professional planning for seamless execution.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      )
    },
    {
      title: 'Honeymoon Packages',
      description: 'Romantic getaways to exotic destinations. Create unforgettable memories with our special honeymoon curation.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      )
    },
    {
      title: 'Vehicle Rentals',
      description: 'Luxury buses, tempo travellers, and cars for rent. Well-maintained fleet with experienced drivers for a safe journey.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
        </svg>
      )
    }
  ];

  const features = [
    {
      title: '24/7 Support',
      desc: 'Round-the-clock assistance for all your travel needs during the trip.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      )
    },
    {
      title: 'Best Price Guarantee',
      desc: 'Competitive pricing without compromising on quality and comfort.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
    {
      title: 'Expert Guides',
      desc: 'Knowledgeable tour managers to enhance your travel experience.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-black">
      <Helmet>
        <title>Our Services - Cuckoo Holidays | Coimbatore</title>
        <meta name="description" content="We offer a wide range of travel services including domestic tours, international packages, corporate travel, college IV trips, and honeymoon planning." />
        <link rel="canonical" href="https://cuckooholidays.com/services" />
      </Helmet>
      {/* Hero Section */}
      <div className="relative pb-24 pt-8 bg-black overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2021&q=80')] bg-cover bg-center opacity-30"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black"></div>
        <div className="relative max-w-7xl mx-auto px-4 text-center">
          <div data-aos="fade-down">
            <h2 className="text-cuckoo-red font-bold tracking-[0.2em] uppercase mb-4 text-sm md:text-base">Our Expertise</h2>
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-white mb-6">
              World-Class <span className="text-cuckoo-red">Travel Services</span>
            </h1>
            <p className="text-gray-300 max-w-2xl mx-auto text-lg leading-relaxed">
              We don't just plan trips; we craft experiences. From corporate retreats to family vacations, 
              Cuckoo Holidays ensures every journey is memorable.
            </p>
          </div>
        </div>
      </div>

      {/* Main Services Grid */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <div 
                key={index} 
                data-aos="fade-up" 
                data-aos-delay={index * 100}
                className="group relative bg-zinc-800/30 backdrop-blur-sm border border-white/5 rounded-2xl p-8 hover:bg-zinc-800/50 transition-all duration-300 hover:-translate-y-2"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-cuckoo-red/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
                <div className="relative z-10">
                  <div className="w-14 h-14 bg-zinc-900 rounded-xl flex items-center justify-center text-cuckoo-red mb-6 group-hover:scale-110 transition-transform duration-300 border border-white/5 shadow-lg">
                    {service.icon}
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3 group-hover:text-cuckoo-red transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-gray-400 leading-relaxed">
                    {service.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-black/50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16" data-aos="fade-up">
            <h2 className="text-3xl font-bold text-white mb-4">Why Travel With Us?</h2>
            <div className="w-20 h-1 bg-cuckoo-red mx-auto rounded-full"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} data-aos="fade-up" data-aos-delay={index * 100} className="text-center p-6">
                <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center text-white mx-auto mb-6 shadow-lg shadow-cuckoo-red/20">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <div 
            data-aos="zoom-in"
            className="relative rounded-3xl overflow-hidden bg-zinc-900 border border-cuckoo-red/20 p-12 text-center"
          >
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Ready to Start Your Adventure?</h2>
              <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
                Contact us today to plan your perfect trip. We customize packages to suit your budget and preferences.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link 
                  to="/contact" 
                  className="px-8 py-4 bg-white text-cuckoo-red font-bold rounded-full hover:bg-gray-100 transition-colors shadow-lg"
                >
                  Contact Us
                </Link>
                <Link 
                  to="/packages" 
                  className="px-8 py-4 bg-black/30 text-white font-bold rounded-full hover:bg-black/50 transition-colors backdrop-blur-sm border border-white/20"
                >
                  View Packages
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
