import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AdminHero() {
  const [heroData, setHeroData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const { token } = useAuth();

  useEffect(() => {
    fetchHeroData();
  }, []);

  const fetchHeroData = async () => {
    try {
      const response = await fetch('/api/hero');
      const data = await response.json();
      if (data.success) {
        setHeroData(data.data);
      } else {
        setError('Failed to fetch hero data');
      }
    } catch (err) {
      setError('Error fetching data');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    
    const form = e.target;
    const formData = new FormData(form);

    try {
      const response = await fetch('/api/hero', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      
      const data = await response.json();
      
      if (data.success) {
        setSuccessMsg('Hero section updated successfully');
        fetchHeroData(); // Refresh data
        setTimeout(() => setSuccessMsg(''), 3000);
      } else {
        setError(data.error || 'Failed to update hero section');
      }
    } catch (err) {
      setError('Error updating hero section');
    }
  };

  if (loading) return <div className="p-8 text-center text-white">Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-white mb-8">Hero Section Management</h1>
      
      {error && (
        <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}
      
      {successMsg && (
        <div className="bg-green-900/50 border border-green-500 text-green-200 px-4 py-3 rounded mb-6">
          {successMsg}
        </div>
      )}

      {heroData && (
        <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
          <form onSubmit={handleUpdate} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Text Content */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Title (Main Heading)</label>
                  <input
                    type="text"
                    name="title"
                    defaultValue={heroData.title}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-white focus:border-cuckoo-red outline-none"
                  />
                  <p className="text-xs text-gray-500 mt-1">Note: The animated words are currently hardcoded in the component.</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Subtitle (Description)</label>
                  <textarea
                    name="subtitle"
                    defaultValue={heroData.subtitle}
                    rows="4"
                    className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-white focus:border-cuckoo-red outline-none"
                  ></textarea>
                </div>
              </div>

              {/* Images */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Desktop Background Image</label>
                  <div className="flex items-center gap-4 mb-2">
                    {heroData.desktop_image && (
                      <img 
                        src={heroData.desktop_image} 
                        alt="Desktop" 
                        className="w-32 h-20 object-cover rounded border border-zinc-700"
                      />
                    )}
                    <input
                      type="file"
                      name="desktop_image"
                      accept="image/*"
                      className="text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-zinc-800 file:text-cuckoo-red hover:file:bg-zinc-700"
                    />
                  </div>
                  <div className="mt-2">
                    <label className="block text-xs text-gray-500 mb-1">Opacity (%)</label>
                    <input 
                      type="range" 
                      name="desktop_opacity" 
                      min="0" 
                      max="100" 
                      defaultValue={heroData.desktop_opacity || 100}
                      className="w-full h-2 bg-zinc-700 rounded-lg appearance-none cursor-pointer"
                      onChange={(e) => e.target.nextElementSibling.innerText = e.target.value + '%'}
                    />
                    <span className="text-xs text-gray-400 ml-2">{heroData.desktop_opacity || 100}%</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Mobile Background Image</label>
                  <div className="flex items-center gap-4 mb-2">
                    {heroData.mobile_image && (
                      <img 
                        src={heroData.mobile_image} 
                        alt="Mobile" 
                        className="w-20 h-32 object-cover rounded border border-zinc-700"
                      />
                    )}
                    <input
                      type="file"
                      name="mobile_image"
                      accept="image/*"
                      className="text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-zinc-800 file:text-cuckoo-red hover:file:bg-zinc-700"
                    />
                  </div>
                  <div className="mt-2">
                    <label className="block text-xs text-gray-500 mb-1">Opacity (%)</label>
                    <input 
                      type="range" 
                      name="mobile_opacity" 
                      min="0" 
                      max="100" 
                      defaultValue={heroData.mobile_opacity || 100}
                      className="w-full h-2 bg-zinc-700 rounded-lg appearance-none cursor-pointer"
                      onChange={(e) => e.target.nextElementSibling.innerText = e.target.value + '%'}
                    />
                    <span className="text-xs text-gray-400 ml-2">{heroData.mobile_opacity || 100}%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-800 flex justify-end">
              <button
                type="submit"
                className="bg-cuckoo-red hover:bg-red-700 text-white px-6 py-2 rounded-lg transition font-medium"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
