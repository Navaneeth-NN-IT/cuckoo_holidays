import React, { useState, useEffect } from 'react';
import { Image as ImageIcon, Video, Upload, Trash2, Globe, Lock, Eye, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';

export default function MemoriesTab({ tripId, isLeader }) {
  const { user, token } = useAuth();
  const { error: showError } = useToast();
  const { confirm } = useConfirm();
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState(null);

  useEffect(() => {
    fetchMedia();
  }, [tripId]);

  const fetchMedia = async () => {
    try {
      const res = await fetch(`/api/trips/${tripId}/media`);
      const data = await res.json();
      if (data.success) {
        setMedia(data.data);
      }
    } catch (err) {
      console.error('Failed to load media', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Validate file size and type
    const maxImageSize = 10 * 1024 * 1024; // 10MB for images
    const maxVideoSize = 50 * 1024 * 1024; // 50MB for videos
    const imageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    const videoTypes = ['video/mp4', 'video/webm', 'video/quicktime'];
    const allowedTypes = [...imageTypes, ...videoTypes];
    
    for (let i = 0; i < files.length; i++) {
      const isVideo = videoTypes.includes(files[i].type);
      const maxSize = isVideo ? maxVideoSize : maxImageSize;
      if (files[i].size > maxSize) {
        showError(`File "${files[i].name}" exceeds ${isVideo ? '50MB' : '10MB'} limit`);
        e.target.value = '';
        return;
      }
      if (!allowedTypes.includes(files[i].type)) {
        showError(`File "${files[i].name}" has unsupported format. Use JPEG, PNG, GIF, WebP, MP4, WebM, or MOV.`);
        e.target.value = '';
        return;
      }
    }

    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('files[]', files[i]);
    }
    formData.append('user_id', user.id);

    setUploading(true);
    try {
      const res = await fetch(`/api/trips/${tripId}/media`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        fetchMedia();
        e.target.value = ''; // Reset file input
      } else {
        showError('Upload failed: ' + data.error);
      }
    } catch (err) {
      console.error('Upload error', err);
      showError('Upload error');
    } finally {
      setUploading(false);
    }
  };

  const toggleVisibility = async (mediaId, currentStatus) => {
    // Ensure currentStatus is treated as boolean
    const isPublic = currentStatus == 1;
    try {
      const res = await fetch(`/api/trips/${tripId}/media/${mediaId}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ is_public: !isPublic ? 1 : 0 })
      });
      if (res.ok) {
        setMedia(media.map(m => m.id === mediaId ? { ...m, is_public: !isPublic ? 1 : 0 } : m));
      }
    } catch (err) {
      console.error('Toggle error', err);
    }
  };

  const handleDelete = async (mediaId) => {
    if (!await confirm('Are you sure you want to delete this?')) return;
    try {
      const res = await fetch(`/api/trips/${tripId}/media/${mediaId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        setMedia(media.filter(m => m.id !== mediaId));
        if (selectedMedia && selectedMedia.id === mediaId) {
          setSelectedMedia(null);
        }
      }
    } catch (err) {
      console.error('Delete error', err);
    }
  };

  const handlePrev = (e) => {
    e && e.stopPropagation();
    if (!media.length) return;
    const currentIndex = media.findIndex(m => m.id === selectedMedia.id);
    const prevIndex = (currentIndex - 1 + media.length) % media.length;
    setSelectedMedia(media[prevIndex]);
  };

  const handleNext = (e) => {
    e && e.stopPropagation();
    if (!media.length) return;
    const currentIndex = media.findIndex(m => m.id === selectedMedia.id);
    const nextIndex = (currentIndex + 1) % media.length;
    setSelectedMedia(media[nextIndex]);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!selectedMedia) return;
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'Escape') setSelectedMedia(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedMedia, media]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <ImageIcon className="w-6 h-6 text-cuckoo-red" /> Trip Memories
        </h3>
        <label className={`btn-primary cursor-pointer ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
          <input type="file" className="hidden" multiple accept="image/*,video/*" onChange={handleUpload} disabled={uploading} />
          <Upload className="w-4 h-4" /> {uploading ? 'Uploading...' : 'Upload Media'}
        </label>
      </div>

      {loading ? (
        <div className="text-center text-gray-400 py-8">Loading memories...</div>
      ) : media.length === 0 ? (
        <div className="text-center py-12 bg-gray-800/30 rounded-xl border border-dashed border-gray-700">
          <ImageIcon className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400">No memories shared yet. Be the first to upload!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {media.map(item => (
            <div 
              key={item.id} 
              className="group relative bg-gray-900 rounded-lg overflow-hidden border border-gray-800 cursor-pointer"
              onClick={() => setSelectedMedia(item)}
            >
              <div className="aspect-square">
                {item.file_type === 'video' ? (
                  <video src={`${item.file_path}#t=0.1`} className="w-full h-full object-cover" preload="metadata" />
                ) : (
                  <img src={item.file_path} alt="Trip memory" className="w-full h-full object-cover" />
                )}
              </div>
              
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3">
                <div className="flex justify-between items-start">
                  <span className="text-xs text-white bg-black/50 px-2 py-1 rounded">
                    {item.user_name || 'Unknown'}
                  </span>
                  {(isLeader || user.id == item.user_id) && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }} 
                      className="text-red-400 hover:text-red-300 p-1 bg-black/50 rounded-full"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {isLeader && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); toggleVisibility(item.id, item.is_public); }}
                    className={`flex items-center justify-center gap-1 text-xs py-1 px-2 rounded-full w-full ${
                      item.is_public == 1 ? 'bg-green-600 text-white' : 'bg-gray-600 text-gray-300'
                    }`}
                  >
                    {item.is_public == 1 ? <><Globe className="w-3 h-3" /> Public</> : <><Lock className="w-3 h-3" /> Private</>}
                  </button>
                )}
                {!isLeader && item.is_public == 1 && (
                   <div className="text-center">
                      <span className="inline-flex items-center gap-1 text-xs text-green-400 bg-black/50 px-2 py-1 rounded-full">
                        <Globe className="w-3 h-3" /> Public
                      </span>
                   </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedMedia && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelectedMedia(null)}>
          <button className="absolute top-4 right-4 text-white/50 hover:text-white transition z-50">
            <X size={32} />
          </button>

          {/* Navigation Buttons */}
          <button 
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 text-white/75 hover:text-white hover:bg-black/70 rounded-full transition z-50 hidden md:block"
          >
            <ChevronLeft size={40} />
          </button>

          <button 
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 text-white/75 hover:text-white hover:bg-black/70 rounded-full transition z-50 hidden md:block"
          >
            <ChevronRight size={40} />
          </button>

          <div className="max-w-5xl w-full max-h-[90vh] flex flex-col items-center relative" onClick={e => e.stopPropagation()}>
            {selectedMedia.file_type === 'video' ? (
              <video 
                key={selectedMedia.id}
                src={selectedMedia.file_path} 
                controls 
                autoPlay 
                className="max-w-full max-h-[80vh] rounded-lg shadow-2xl"
              />
            ) : (
              <img 
                key={selectedMedia.id}
                src={selectedMedia.file_path} 
                alt="Trip memory" 
                className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-2xl"
              />
            )}
            <div className="mt-4 text-center">
              <p className="text-gray-400 text-sm">Uploaded by {selectedMedia.user_name || 'Unknown'}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
