import React, { useState, useEffect } from 'react'
import { Image as ImageIcon, Film, Trash2, Upload, Plus, X, Save } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useConfirm } from '../context/ConfirmContext'

export default function AdminGallery() {
  const { token, user } = useAuth()
  const { success, error: showError } = useToast()
  const { confirm } = useConfirm()
  const [media, setMedia] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [trips, setTrips] = useState([])
  const [selectedTrip, setSelectedTrip] = useState('')
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [activeTab, setActiveTab] = useState('images') // 'images' | 'videos'
  const [savingOrder, setSavingOrder] = useState(false)
  const [draggedItem, setDraggedItem] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 20

  useEffect(() => {
    fetchMedia()
    fetchTrips()
  }, [])

  // Reset page when tab changes
  useEffect(() => {
    setCurrentPage(1)
  }, [activeTab])

  const fetchMedia = async () => {
    try {
      const response = await fetch('/api/media/public')
      const result = await response.json()
      if (result.success && Array.isArray(result.data)) {
        setMedia(result.data)
      } else {
        setMedia([])
      }
    } catch (error) {
      console.error('Error fetching media:', error)
      setMedia([])
    } finally {
      setLoading(false)
    }
  }

  // Helper to check if item is video (Robust check)
  const isVideo = (item) => {
    if (!item) return false;
    
    // Check extension first as it's the source of truth for the file on disk
    if (item.file_path) {
      const ext = item.file_path.split('.').pop().toLowerCase();
      const videoExts = ['mp4', 'mov', 'avi', 'wmv', 'flv', 'webm', 'mkv'];
      const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'heic'];
      
      if (videoExts.includes(ext)) return true;
      if (imageExts.includes(ext)) return false;
    }

    // Fallback to DB type if extension is ambiguous or missing
    return item.file_type === 'video';
  }

  const fetchTrips = async () => {
    try {
      const response = await fetch('/api/trips', {
        headers: { Authorization: `Bearer ${token}` }
      })
      const result = await response.json()
      if (result.success) {
        setTrips(result.data)
      }
    } catch (error) {
      console.error('Error fetching trips:', error)
    }
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!selectedTrip) {
      showError('Please select a trip or General Gallery.')
      return
    }

    const files = e.target.files.files
    if (!files || files.length === 0) return

    const formData = new FormData()
    for (let i = 0; i < files.length; i++) {
      formData.append('files[]', files[i])
    }
    
    if (selectedTrip === 'general') {
      formData.append('trip_id', 'general')
      formData.append('title', e.target.title?.value || 'General Gallery')
      formData.append('description', e.target.description?.value || '')
    } else {
      formData.append('trip_id', selectedTrip)
      formData.append('is_public', '1')
    }
    
    // Always append user_id
    if (user) formData.append('user_id', user.id)

    setUploading(true)
    try {
      const url = selectedTrip === 'general' 
        ? '/api/media/general' 
        : `/api/trips/${selectedTrip}/media`

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      })
      const result = await response.json()
      if (result.success) {
        fetchMedia()
        setShowUploadModal(false)
        e.target.reset()
        success('Media uploaded successfully')
      } else {
        showError(result.message || result.error || 'Upload failed')
      }
    } catch (error) {
      console.error('Upload error:', error)
      showError('Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id, tripId, source) => {
    if (!await confirm('Are you sure you want to delete this item?')) return

    try {
      const url = source === 'general'
        ? `/api/media/general/${id}`
        : `/api/trips/${tripId}/media/${id}`

      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      const result = await response.json()
      if (result.success) {
        setMedia(media.filter(m => m.id !== id))
        success('Media deleted successfully')
      } else {
        showError(result.message || 'Delete failed')
      }
    } catch (error) {
      console.error('Delete error:', error)
    }
  }

  const saveOrder = async () => {
    setSavingOrder(true)
    try {
      // Prepare payload
      const items = media.map((m, index) => ({
        id: m.id,
        source: m.source // 'general' or 'trip'
      }))

      const response = await fetch('/api/media/order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ items })
      })

      const result = await response.json()
      if (result.success) {
        success('Order saved successfully')
      } else {
        showError('Failed to save order')
      }
    } catch (error) {
      console.error('Error saving order:', error)
      showError('Failed to save order')
    } finally {
      setSavingOrder(false)
    }
  }

  const handleDragStart = (e, index) => {
    setDraggedItem(index);
    e.dataTransfer.effectAllowed = "move";
    // Set a transparent drag image or custom one if needed
    // e.dataTransfer.setDragImage(e.target, 0, 0);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    
    if (draggedItem === null || draggedItem === index) return;

    const filteredItems = media.filter(m => activeTab === 'images' ? !isVideo(m) : isVideo(m));
    
    // Safety check
    if (!filteredItems[draggedItem] || !filteredItems[index]) return;

    // Get the actual indices in the main media array
    const draggedMediaIndex = media.findIndex(m => m.id === filteredItems[draggedItem].id);
    const targetMediaIndex = media.findIndex(m => m.id === filteredItems[index].id);

    if (draggedMediaIndex === -1 || targetMediaIndex === -1) return;

    const newMedia = [...media];
    // Remove dragged item
    const [removed] = newMedia.splice(draggedMediaIndex, 1);
    // Insert at new position
    newMedia.splice(targetMediaIndex, 0, removed);

    setMedia(newMedia);
    setDraggedItem(index);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  const filteredMedia = media.filter(m => activeTab === 'images' ? !isVideo(m) : isVideo(m));

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredMedia.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredMedia.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div className="min-h-screen pt-6 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">Gallery Management</h1>
          <div className="flex gap-2 w-full sm:w-auto">
            <button 
              onClick={saveOrder}
              disabled={savingOrder}
              className="bg-green-600 text-white px-4 py-2 rounded-full flex items-center justify-center gap-2 hover:bg-green-700 transition disabled:opacity-50"
            >
              <Save size={20} /> {savingOrder ? 'Saving...' : 'Save Order'}
            </button>
            <button 
              onClick={() => setShowUploadModal(true)}
              className="bg-cuckoo-red text-white px-6 py-2 rounded-full flex items-center justify-center gap-2 hover:bg-red-700 transition"
            >
              <Upload size={20} /> Upload Media
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-gray-700 pb-1">
          <button
            onClick={() => setActiveTab('images')}
            className={`pb-3 px-4 font-medium transition-colors relative ${
              activeTab === 'images' ? 'text-cuckoo-red' : 'text-gray-400 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2">
              <ImageIcon size={20} /> Images
            </div>
            {activeTab === 'images' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-cuckoo-red"></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('videos')}
            className={`pb-3 px-4 font-medium transition-colors relative ${
              activeTab === 'videos' ? 'text-cuckoo-red' : 'text-gray-400 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2">
              <Film size={20} /> Videos
            </div>
            {activeTab === 'videos' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-cuckoo-red"></div>
            )}
          </button>
        </div>

        {loading ? (
          <div className="text-center text-gray-500">Loading...</div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {currentItems.map((item, index) => {
                // Calculate actual index in the filtered list for drag logic
                const actualIndex = indexOfFirstItem + index;
                
                return (
                  <div 
                    key={item.id} 
                    draggable
                    onDragStart={(e) => handleDragStart(e, actualIndex)}
                    onDragOver={(e) => handleDragOver(e, actualIndex)}
                    onDragEnd={handleDragEnd}
                    className={`relative group aspect-square bg-gray-800 rounded-lg overflow-hidden border transition-all cursor-move ${
                      draggedItem === actualIndex ? 'opacity-50 border-cuckoo-red border-2 scale-95' : 'border-gray-800 hover:border-gray-600'
                    }`}
                  >
                    {isVideo(item) ? (
                      <video src={`${item.file_path}#t=0.1`} className="w-full h-full object-cover pointer-events-none" preload="metadata" />
                    ) : (
                      <img src={item.file_path} alt={item.caption} className="w-full h-full object-cover pointer-events-none" />
                    )}
                    
                    {/* Overlay Actions */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center gap-3">
                      <button 
                        onClick={() => handleDelete(item.id, item.trip_id, item.source)}
                        className="p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transform hover:scale-110 transition"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                      <span className="text-xs text-gray-300 font-mono">Drag to reorder</span>
                    </div>
                    
                    <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/90 to-transparent pointer-events-none">
                      <p className="text-xs text-white truncate font-medium">{item.trip_name}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {filteredMedia.length > itemsPerPage && (
              <div className="flex justify-center mt-8 gap-2">
                <button
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`px-3 py-1 rounded-lg ${currentPage === 1 ? 'bg-gray-800 text-gray-500 cursor-not-allowed' : 'bg-gray-800 text-white hover:bg-gray-700'}`}
                >
                  Prev
                </button>
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => paginate(i + 1)}
                    className={`px-3 py-1 rounded-lg ${currentPage === i + 1 ? 'bg-cuckoo-red text-white' : 'bg-gray-800 text-white hover:bg-gray-700'}`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={`px-3 py-1 rounded-lg ${currentPage === totalPages ? 'bg-gray-800 text-gray-500 cursor-not-allowed' : 'bg-gray-800 text-white hover:bg-gray-700'}`}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}

        {filteredMedia.length === 0 && !loading && (
          <div className="text-center py-12 text-gray-500">
            No {activeTab} found. Upload some to get started!
          </div>
        )}

        {/* Upload Modal */}
        {showUploadModal && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <div className="bg-gray-900 p-6 rounded-2xl max-w-md w-full border border-gray-800">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-white">Upload to Gallery</h3>
                <button onClick={() => setShowUploadModal(false)} className="text-gray-400 hover:text-white">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleUpload} className="space-y-4">
                <div>
                  <label className="block text-gray-400 mb-2">Select Trip / Album</label>
                  <div className="flex gap-2">
                    <select 
                      value={selectedTrip} 
                      onChange={(e) => setSelectedTrip(e.target.value)}
                      className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cuckoo-red"
                      required
                    >
                      <option value="">-- Select Trip --</option>
                      <option value="general">General Gallery</option>
                      {trips.map(trip => (
                        <option key={trip.id} value={trip.id}>{trip.trip_name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {selectedTrip === 'general' && (
                  <>
                    <div>
                      <label className="block text-gray-400 mb-2">Title (Optional)</label>
                      <input 
                        type="text" 
                        name="title"
                        placeholder="e.g., Summer Vibes"
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cuckoo-red"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 mb-2">Description (Optional)</label>
                      <textarea 
                        name="description"
                        placeholder="Short description..."
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cuckoo-red"
                        rows="2"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-gray-400 mb-2">Select Files</label>
                  <input 
                    type="file" 
                    name="files" 
                    multiple 
                    accept="image/*,video/*"
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cuckoo-red"
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={uploading}
                  className="w-full bg-cuckoo-red text-white py-3 rounded-lg font-bold hover:bg-red-700 transition disabled:opacity-50"
                >
                  {uploading ? 'Uploading...' : 'Upload Media'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
