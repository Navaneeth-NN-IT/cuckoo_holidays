import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft, Search } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 pt-24 pb-12">
      <div className="max-w-lg w-full text-center">
        {/* 404 Illustration */}
        <div className="mb-8 relative">
          <div className="text-[150px] md:text-[200px] font-bold text-gray-800 leading-none select-none">
            404
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-cuckoo-red/20 flex items-center justify-center">
              <Search className="w-12 h-12 md:w-16 md:h-16 text-cuckoo-red" />
            </div>
          </div>
        </div>
        
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
          Page Not Found
        </h1>
        
        <p className="text-gray-400 mb-8 text-lg">
          Oops! The page you're looking for doesn't exist or has been moved. 
          Let's get you back on track.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => window.history.back()}
            className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" /> Go Back
          </button>
          <Link
            to="/"
            className="px-6 py-3 bg-cuckoo-red hover:bg-red-700 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <Home className="w-5 h-5" /> Back to Home
          </Link>
        </div>
        
        {/* Quick Links */}
        <div className="mt-12 pt-8 border-t border-gray-800">
          <p className="text-gray-500 text-sm mb-4">Popular pages you might be looking for:</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/packages" className="text-cuckoo-red hover:text-red-400 text-sm font-medium">
              Packages
            </Link>
            <span className="text-gray-700">•</span>
            <Link to="/trips" className="text-cuckoo-red hover:text-red-400 text-sm font-medium">
              Trips
            </Link>
            <span className="text-gray-700">•</span>
            <Link to="/gallery" className="text-cuckoo-red hover:text-red-400 text-sm font-medium">
              Gallery
            </Link>
            <span className="text-gray-700">•</span>
            <Link to="/contact" className="text-cuckoo-red hover:text-red-400 text-sm font-medium">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
