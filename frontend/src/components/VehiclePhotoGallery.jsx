import React, { useEffect, useState } from 'react';

export default function VehiclePhotoGallery({ vehicleId }) {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPhotos();
    // eslint-disable-next-line
  }, [vehicleId]);

  const fetchPhotos = async () => {
    setLoading(true);
    setError('');
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/vehicles/${vehicleId}/photos`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        setPhotos(data.data);
      } else {
        setError(data.error || 'Failed to fetch photos');
      }
    } catch (err) {
      setError('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-gray-400">Loading photos...</div>;
  if (error) return <div className="text-red-400">{error}</div>;

  return (
    <div className="flex flex-wrap gap-3 mt-2">
      {photos.length === 0 && <div className="text-gray-500">No photos uploaded.</div>}
      {photos.map(photo => (
        <div key={photo.id} className="w-28 h-20 rounded-lg overflow-hidden border border-gray-700 bg-zinc-900 flex items-center justify-center">
          <img
            src={photo.photo_url}
            alt="Vehicle"
            className="object-cover w-full h-full hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </div>
      ))}
    </div>
  );
}
