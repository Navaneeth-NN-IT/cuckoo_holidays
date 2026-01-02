import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MapPin, ChevronRight, Navigation } from 'lucide-react';

export default function ActiveTripShortcut() {
  const { user, role } = useAuth();
  const [activeTrip, setActiveTrip] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && role === 'user') {
      fetchUserTrips();
    } else {
      setLoading(false);
    }
  }, [user, role]);

  const fetchUserTrips = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/auth/user/${user?.id}/trips`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (data.success) {
        // Find the first ongoing trip
        const ongoing = data.data.find(trip => trip.status === 'ongoing');
        setActiveTrip(ongoing);
      }
    } catch (err) {
      console.error('Error fetching trips for shortcut:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !activeTrip) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 animate-slide-up">
      <div className="max-w-md mx-auto bg-gray-900/95 backdrop-blur-md border border-cuckoo-red/30 rounded-xl shadow-2xl shadow-black/50 overflow-hidden">
        <div className="p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-10 h-10 rounded-full bg-cuckoo-red/20 flex items-center justify-center flex-shrink-0 animate-pulse">
              <Navigation className="w-5 h-5 text-cuckoo-red" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-xs font-bold text-cuckoo-red uppercase tracking-wider">Live Trip</span>
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping" />
              </div>
              <h3 className="text-white font-bold truncate text-sm sm:text-base">{activeTrip.trip_name}</h3>
              <p className="text-gray-400 text-xs truncate flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {activeTrip.destination}
              </p>
            </div>
          </div>
          
          <Link 
            to={`/user/trips/${activeTrip.id}`}
            className="flex items-center gap-1 bg-cuckoo-red hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors whitespace-nowrap group"
          >
            View
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
        
        {/* Progress bar decoration */}
        <div className="h-1 w-full bg-gray-800">
          <div className="h-full bg-gradient-to-r from-cuckoo-red to-orange-500 w-full animate-progress-indeterminate" />
        </div>
      </div>

      <style>{`
        @keyframes slide-up {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-slide-up {
          animation: slide-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes progress-indeterminate {
          0% { width: 0%; margin-left: 0%; }
          50% { width: 70%; margin-left: 30%; }
          100% { width: 0%; margin-left: 100%; }
        }
        .animate-progress-indeterminate {
          animation: progress-indeterminate 2s infinite linear;
        }
      `}</style>
    </div>
  );
}
