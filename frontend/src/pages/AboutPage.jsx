import React, { useEffect } from 'react'
import AOS from 'aos';
import 'aos/dist/aos.css';
import About from '../components/About'
import { Helmet } from 'react-helmet-async'

export default function AboutPage() {
  useEffect(() => {
    AOS.init({ duration: 1000 });
  }, []);

  return (
    <div className="min-h-screen bg-black pb-12">
      <Helmet>
        <title>About Us - Cuckoo Holidays | Coimbatore</title>
        <meta name="description" content="Learn about Cuckoo Holidays, our journey since 2017, and our mission to make travel accessible and unforgettable. We specialize in domestic tours and customized itineraries." />
        <link rel="canonical" href="https://cuckooholidays.com/about" />
      </Helmet>
      {/* Hero Section */}
      <div className="relative pb-20 pt-8 bg-black overflow-hidden mb-16">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?ixlib=rb-4.0.3&auto=format&fit=crop&w=2021&q=80')] bg-cover bg-center opacity-30"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black"></div>
        <div className="relative max-w-7xl mx-auto px-4 text-center">
          <div data-aos="fade-down">
            <h2 className="text-cuckoo-red font-bold tracking-[0.2em] uppercase mb-4 text-sm md:text-base">Our Journey</h2>
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-white mb-6">
              The Story of <span className="text-cuckoo-red">Cuckoo Holidays</span>
            </h1>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-12 text-gray-300 text-lg leading-relaxed">
          <div data-aos="fade-up">
            <h3 className="text-2xl font-bold text-white mb-4">Humble Beginnings</h3>
            <p>
              It all started in 2017 with a simple idea: travel should be about connection. Connection with nature, with culture, and with oneself. What began as a small group of friends organizing weekend treks has now blossomed into a full-fledged travel company dedicated to curating unique experiences.
            </p>
          </div>

          <div data-aos="fade-up">
            <h3 className="text-2xl font-bold text-white mb-4">Our Mission</h3>
            <p>
              At Cuckoo Holidays, our mission is to make the world accessible to everyone. We believe that travel is the best education. We strive to create itineraries that go beyond the tourist traps, offering authentic glimpses into the local way of life. Whether it's a college industrial visit or a luxury honeymoon, we pour the same amount of passion into planning every detail.
            </p>
          </div>

          <div data-aos="fade-up" className="grid grid-cols-1 md:grid-cols-2 gap-8 my-12">
            <img 
              src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80" 
              alt="Mountain view" 
              className="w-full h-64 md:h-96 object-cover rounded-2xl shadow-2xl hover:scale-105 transition-transform duration-500"
            />
            <img 
              src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80" 
              alt="Travelers" 
              className="w-full h-64 md:h-96 object-cover rounded-2xl shadow-2xl hover:scale-105 transition-transform duration-500 md:mt-12"
            />
          </div>

          <div data-aos="fade-up">
            <h3 className="text-2xl font-bold text-white mb-4">Looking Ahead</h3>
            <p>
              As we grow, our commitment to sustainable and responsible tourism grows with us. We are constantly exploring new destinations and partnerships to bring you the best the world has to offer. We invite you to join us on this journey, to explore, to discover, and to create memories that will last a lifetime.
            </p>
          </div>
        </div>
      </div>

      {/* Re-use the existing About component for the "Why Choose Us" cards */}
      <div className="mt-20">
        <About />
      </div>
    </div>
  )
}
