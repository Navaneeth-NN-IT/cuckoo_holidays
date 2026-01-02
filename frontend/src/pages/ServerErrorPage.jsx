import React from 'react';
import { Link } from 'react-router-dom';
import { Home, RefreshCw, AlertTriangle } from 'lucide-react';

export default function ServerErrorPage() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 pt-24 pb-12">
      <div className="max-w-lg w-full text-center">
        {/* 500 Illustration */}
        <div className="mb-8 relative">
          <div className="text-[150px] md:text-[200px] font-bold text-gray-800 leading-none select-none">
            500
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-red-900/30 flex items-center justify-center animate-pulse">
              <AlertTriangle className="w-12 h-12 md:w-16 md:h-16 text-red-500" />
            </div>
          </div>
        </div>
        
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
          Server Error
        </h1>
        
        <p className="text-gray-400 mb-8 text-lg">
          Something went wrong on our end. Our team has been notified and is working to fix it.
          Please try again in a few moments.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-5 h-5" /> Try Again
          </button>
          <Link
            to="/"
            className="px-6 py-3 bg-cuckoo-red hover:bg-red-700 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <Home className="w-5 h-5" /> Back to Home
          </Link>
        </div>
        
        {/* Support Info */}
        <div className="mt-12 pt-8 border-t border-gray-800">
          <p className="text-gray-500 text-sm mb-2">Still having issues?</p>
          <Link to="/contact" className="text-cuckoo-red hover:text-red-400 text-sm font-medium">
            Contact our support team →
          </Link>
        </div>
      </div>
    </div>
  );
}
