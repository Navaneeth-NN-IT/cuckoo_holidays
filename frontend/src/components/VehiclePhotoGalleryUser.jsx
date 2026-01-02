import React, { useEffect, useState } from 'react';

export default function VehiclePhotoGalleryUser({ vehicleId }) {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalIndex, setModalIndex] = useState(0);

  useEffect(() => {
    fetchPhotos();
    // eslint-disable-next-line
  }, [vehicleId]);

  const fetchPhotos = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/vehicles/${vehicleId}/photos`);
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
  if (!photos.length) return null;

  return (
    <div className="mt-2">
      <div className="flex flex-wrap gap-2">
        {photos.map((photo, idx) => (
          <button
            key={photo.id}
            className="w-20 h-14 rounded border border-gray-700 overflow-hidden bg-zinc-900 focus:outline-none"
            onClick={() => { setModalOpen(true); setModalIndex(idx); }}
            title="Click to view larger"
          >
            <img
              src={photo.photo_url}
              alt="Vehicle"
              className="object-cover w-full h-full hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          </button>
        ))}
      </div>
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80" onClick={() => setModalOpen(false)}>
          <div className="relative max-w-2xl w-full flex flex-col items-center" onClick={e => e.stopPropagation()}>
            <img
              src={photos[modalIndex].photo_url}
              alt="Vehicle Large"
              className="max-h-[80vh] rounded-lg shadow-2xl"
            />
            <div className="flex gap-2 mt-4">
              <button
                className="px-3 py-1 bg-zinc-800 text-white rounded-lg"
                onClick={() => setModalOpen(false)}
              >Close</button>
              {photos.length > 1 && (
                <>
                  <button
                    className="px-3 py-1 bg-zinc-800 text-white rounded-lg"
                    onClick={() => setModalIndex((modalIndex - 1 + photos.length) % photos.length)}
                  >Prev</button>
                  <button
                    className="px-3 py-1 bg-zinc-800 text-white rounded-lg"
                    onClick={() => setModalIndex((modalIndex + 1) % photos.length)}
                  >Next</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
