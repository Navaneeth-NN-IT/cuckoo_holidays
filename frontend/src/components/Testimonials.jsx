import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

export default function Testimonials() {
  const [reviews, setReviews] = useState([
    {
      id: 1,
      name: "Sarah Johnson",
      role: "Adventure Traveler",
      tripId: null,
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80",
      text: "The trip to Manali was absolutely breathtaking! Cuckoo Holidays handled everything perfectly. The hotels were amazing and the guide was very knowledgeable.",
      rating: 5
    },
    {
      id: 2,
      name: "Michael Chen",
      role: "Corporate Group Lead",
      tripId: null,
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80",
      text: "Organized a team retreat for 50 people. The logistics were flawless. It was the stress-free experience we needed. Highly recommended for corporate trips!",
      rating: 5
    },
    {
      id: 3,
      name: "Priya Patel",
      role: "Family Vacation",
      tripId: null,
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80",
      text: "Our family trip to Kerala was magical. The houseboat experience was the highlight. Thank you for customizing the itinerary to suit my parents' needs.",
      rating: 5
    }
  ]);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await fetch('/api/reviews/featured');
        const data = await response.json();
        if (data.success && data.data && data.data.length > 0) {
          const mappedReviews = data.data.map(r => ({
            id: r.id,
            name: r.user_name || 'Traveler',
            role: r.trip_name || 'Happy Customer',
            tripId: r.trip_id,
            image: r.user_avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(r.user_name || 'User')}&background=random`,
            text: r.review,
            rating: parseInt(r.rating) || 5
          }));
          setReviews(mappedReviews);
        }
      } catch (err) {
        console.error('Failed to fetch testimonials:', err);
      }
    };

    fetchReviews();
  }, []);

  return (
    <section className="py-24 bg-black relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16" data-aos="fade-up">
          <h2 className="text-cuckoo-red font-bold tracking-widest uppercase mb-3 text-sm">Testimonials</h2>
          <h3 className="text-3xl md:text-5xl font-serif font-bold text-white mb-6">What Travelers Say</h3>
          <div className="w-24 h-1 bg-cuckoo-red mx-auto rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.map((review, index) => (
            <div 
              key={review.id} 
              data-aos="fade-up" 
              data-aos-delay={index * 100}
              className="bg-zinc-900/50 border border-gray-800 p-8 rounded-3xl relative hover:bg-zinc-900 transition-colors duration-300"
            >
              {/* Quote Icon */}
              <div className="absolute top-8 right-8 text-cuckoo-red/20">
                <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M14.017 21L14.017 18C14.017 16.896 14.321 15.923 14.929 15.081C15.537 14.239 16.313 13.536 17.257 12.972C18.201 12.408 19.205 12.126 20.269 12.126V7C19.165 7 18.061 7.282 16.957 7.846C15.853 8.41 14.929 9.186 14.185 10.174C13.441 11.162 13.069 12.29 13.069 13.558V21H14.017ZM5.01699 21L5.01699 18C5.01699 16.896 5.32099 15.923 5.92899 15.081C6.53699 14.239 7.31299 13.536 8.25699 12.972C9.20099 12.408 10.205 12.126 11.269 12.126V7C10.165 7 9.06099 7.282 7.95699 7.846C6.85299 8.41 5.92899 9.186 5.18499 10.174C4.44099 11.162 4.06899 12.29 4.06899 13.558V21H5.01699Z" />
                </svg>
              </div>

              <div className="flex items-center gap-4 mb-6">
                <img 
                  src={review.image} 
                  alt={review.name} 
                  className="w-14 h-14 rounded-full object-cover border-2 border-cuckoo-red/50"
                />
                <div>
                  <h4 className="text-white font-bold">{review.name}</h4>
                  {review.tripId ? (
                    <Link to={`/trips/${review.tripId}`} className="text-cuckoo-red text-xs uppercase tracking-wider hover:underline hover:text-red-400 transition-colors">
                      {review.role}
                    </Link>
                  ) : (
                    <p className="text-cuckoo-red text-xs uppercase tracking-wider">{review.role}</p>
                  )}
                </div>
              </div>

              <div className="flex gap-1 mb-4">
                {[...Array(review.rating)].map((_, i) => (
                  <svg key={i} className="w-4 h-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>

              <p className="text-gray-400 italic leading-relaxed">"{review.text}"</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
