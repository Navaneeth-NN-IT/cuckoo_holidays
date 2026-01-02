import React, { useState, useEffect } from 'react';
import { WifiOff, RefreshCw, Home } from 'lucide-react';

export default function OfflinePage() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (isOnline) {
      // Redirect to home when back online
      window.location.href = '/';
    }
  }, [isOnline]);

  const handleRetry = async () => {
    setChecking(true);
    try {
      // Try to fetch a small resource to check connectivity
      await fetch('/api/health', { method: 'HEAD', cache: 'no-store' });
      // If successful, we're online
      window.location.href = '/';
    } catch (e) {
      // Still offline
      setIsOnline(false);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="max-w-lg w-full text-center">
        {/* Offline Illustration */}
        <div className="mb-8">
          <div className="w-32 h-32 mx-auto rounded-full bg-gray-800 flex items-center justify-center mb-6">
            <WifiOff className="w-16 h-16 text-gray-500" />
          </div>
          
          {/* Signal waves animation */}
          <div className="flex justify-center gap-2 mb-6">
            <div className="w-3 h-3 bg-gray-700 rounded-full animate-pulse" style={{ animationDelay: '0ms' }}></div>
            <div className="w-3 h-3 bg-gray-700 rounded-full animate-pulse" style={{ animationDelay: '150ms' }}></div>
            <div className="w-3 h-3 bg-gray-700 rounded-full animate-pulse" style={{ animationDelay: '300ms' }}></div>
          </div>
        </div>
        
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
          You're Offline
        </h1>
        
        <p className="text-gray-400 mb-8 text-lg">
          It looks like you've lost your internet connection. 
          Please check your network and try again.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={handleRetry}
            disabled={checking}
            className="px-6 py-3 bg-cuckoo-red hover:bg-red-700 disabled:bg-gray-700 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <RefreshCw className={`w-5 h-5 ${checking ? 'animate-spin' : ''}`} />
            {checking ? 'Checking...' : 'Try Again'}
          </button>
        </div>
        
        {/* Tips */}
        <div className="mt-12 pt-8 border-t border-gray-800 text-left">
          <p className="text-gray-500 text-sm mb-4 text-center">Things you can try:</p>
          <ul className="text-gray-400 text-sm space-y-2">
            <li className="flex items-start gap-2">
              <span className="text-cuckoo-red">•</span>
              Check if your Wi-Fi or mobile data is turned on
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cuckoo-red">•</span>
              Move closer to your router or try a different location
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cuckoo-red">•</span>
              Restart your router or device
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cuckoo-red">•</span>
              Check if other apps can connect to the internet
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
