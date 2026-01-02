import React, { useState, useEffect } from 'react';
import { Clock, Calendar, PlayCircle, CheckCircle } from 'lucide-react';

const TripTimer = ({ startDate, boardingTime, status }) => {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  function calculateTimeLeft() {
    if (status !== 'scheduled') return null;

    // Combine start date and boarding time (default to 00:00 if no boarding time)
    const timeString = boardingTime || '00:00:00';
    const targetDate = new Date(`${startDate}T${timeString}`);
    const now = new Date();
    
    const difference = targetDate - now;

    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
    }

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
      isPast: false
    };
  }

  useEffect(() => {
    if (status !== 'scheduled') return;

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [startDate, boardingTime, status]);

  if (status === 'completed') {
    return (
      <div className="bg-green-900/20 border border-green-800 rounded-xl p-4 mb-6 flex items-center justify-center gap-3 animate-fade-in">
        <CheckCircle className="text-green-400 w-6 h-6" />
        <span className="text-green-200 font-medium text-lg">This trip has been completed. Hope you had fun!</span>
      </div>
    );
  }

  if (status === 'ongoing' || (timeLeft && timeLeft.isPast)) {
    return (
      <div className="bg-gradient-to-r from-cuckoo-red/20 to-orange-900/20 border border-cuckoo-red/30 rounded-xl p-6 mb-6 text-center animate-pulse-slow">
        <div className="flex items-center justify-center gap-3 mb-2">
          <PlayCircle className="text-cuckoo-red w-8 h-8 animate-pulse" />
          <h2 className="text-2xl font-bold text-white">Trip is Live!</h2>
        </div>
        <p className="text-gray-300">Enjoy every moment of your journey.</p>
      </div>
    );
  }

  if (!timeLeft) return null;

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 mb-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-cuckoo-red/10 rounded-full blur-xl"></div>
      <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-24 h-24 bg-blue-500/10 rounded-full blur-xl"></div>

      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4 text-cuckoo-red">
          <Clock className="w-5 h-5" />
          <span className="font-medium uppercase tracking-wider text-sm">Trip Countdown</span>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-4 text-center">
          <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700/50 backdrop-blur-sm">
            <div className="text-2xl sm:text-4xl font-bold text-white mb-1 font-mono">
              {String(timeLeft.days).padStart(2, '0')}
            </div>
            <div className="text-xs text-gray-400 uppercase tracking-wide">Days</div>
          </div>
          <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700/50 backdrop-blur-sm">
            <div className="text-2xl sm:text-4xl font-bold text-white mb-1 font-mono">
              {String(timeLeft.hours).padStart(2, '0')}
            </div>
            <div className="text-xs text-gray-400 uppercase tracking-wide">Hours</div>
          </div>
          <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700/50 backdrop-blur-sm">
            <div className="text-2xl sm:text-4xl font-bold text-white mb-1 font-mono">
              {String(timeLeft.minutes).padStart(2, '0')}
            </div>
            <div className="text-xs text-gray-400 uppercase tracking-wide">Mins</div>
          </div>
          <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700/50 backdrop-blur-sm">
            <div className="text-2xl sm:text-4xl font-bold text-cuckoo-red mb-1 font-mono">
              {String(timeLeft.seconds).padStart(2, '0')}
            </div>
            <div className="text-xs text-gray-400 uppercase tracking-wide">Secs</div>
          </div>
        </div>
        
        <div className="mt-4 text-center text-sm text-gray-400 flex items-center justify-center gap-2">
          <Calendar className="w-4 h-4" />
          <span>Boarding at {new Date(`${startDate}T${boardingTime || '00:00:00'}`).toLocaleString('en-IN', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}</span>
        </div>
      </div>
    </div>
  );
};

export default TripTimer;
