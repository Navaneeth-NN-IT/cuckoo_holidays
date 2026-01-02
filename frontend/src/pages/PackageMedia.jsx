import React, { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useToast } from '../context/ToastContext'
import { useConfirm } from '../context/ConfirmContext'

export default function PackageMedia(){
  const { id } = useParams()
  const navigate = useNavigate()
  const { success, error: showError } = useToast()
  const { confirm } = useConfirm()
  const fileInputRef = useRef(null)

  const [packageInfo, setPackageInfo] = useState(null)
  const [media, setMedia] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)

  useEffect(()=>{
    loadPackageMedia()
  },[id])

  const loadPackageMedia = async () => {
    try {
      // Load package info
      const pkgRes = await fetch(`/api/packages/${id}`)
      if(pkgRes.ok) {
        const pkgData = await pkgRes.json()
        setPackageInfo(pkgData)
      }

      // Load media
      const mediaRes = await fetch(`/api/packages/${id}/media`)
      if(mediaRes.ok) {
        const mediaData = await mediaRes.json()
        setMedia(mediaData)
      } else {
        // Fallback to package media array
        setMedia(packageInfo?.media?.map((url, idx) => ({
          id: idx+1,
          url,
          type: 'image',
          display_order: idx
        })) || [])
      }
    } catch(err) {
      console.error('Error loading media:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleFileSelect = async (files) => {
    if(!files?.length) return
    
    setUploading(true)
    const formData = new FormData()
    
    Array.from(files).forEach(file => {
      formData.append('files', file)
    })
    formData.append('package_id', id)

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/packages/${id}/media`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      })

      if(!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Upload failed')
      }
      
      await loadPackageMedia() // Reload media
      // Clear file input
      if(fileInputRef.current) fileInputRef.current.value = ''
      success('Files uploaded successfully')
    } catch(err) {
      console.error('Upload error:', err)
      showError('Error uploading files: ' + err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    handleFileSelect(e.dataTransfer.files)
  }

  const deleteMedia = async (mediaId) => {
    if(!await confirm('Delete this media item?')) return

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/packages/${id}/media/${mediaId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if(!res.ok) throw new Error('Delete failed')
      
      setMedia(prev => prev.filter(m => m.id !== mediaId))
      success('Media deleted successfully')
    } catch(err) {
      showError('Error deleting media: ' + err.message)
    }
  }

  const reorderMedia = async (fromIndex, toIndex) => {
    const newMedia = [...media]
    const [moved] = newMedia.splice(fromIndex, 1)
    newMedia.splice(toIndex, 0, moved)
    
    // Update local state immediately
    setMedia(newMedia)

    // Update display_order on backend
    try {
      const token = localStorage.getItem('token');
      await fetch(`/api/packages/${id}/media/reorder`, {
        method: 'PUT',
        headers: {
          'Content-Type':'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          order: newMedia.map((m, idx) => ({ id: m.id, display_order: idx }))
        })
      })
    } catch(err) {
      console.error('Error updating order:', err)
    }
  }

  if(loading) return (
    <section className="py-24">
      <div className="max-w-6xl mx-auto px-4">Loading media...</div>
    </section>
  )

  return (
    <section className="py-24">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-6">
          <Link to="/admin/packages" className="text-sm text-gray-400 hover:text-white">
            ← Back to Packages
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">
            Package Media
          </h1>
          {packageInfo && (
            <p className="text-gray-400">{packageInfo.title}</p>
          )}
        </div>

        {/* Upload Area */}
        <div
          onDragOver={(e)=>{ e.preventDefault(); setDragOver(true) }}
          onDragLeave={()=>setDragOver(false)}
          onDrop={handleDrop}
          className={`mb-8 p-12 border-2 border-dashed rounded-2xl text-center transition-colors ${
            dragOver ? 'border-cuckoo-red bg-red-900/10' : 'border-gray-700 hover:border-gray-600'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,video/*"
            onChange={(e)=>handleFileSelect(e.target.files)}
            className="hidden"
          />
          
          <div className="mb-4">
            <svg className="w-16 h-16 mx-auto text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          
          <p className="text-lg mb-2">
            {uploading ? 'Uploading...' : 'Drag & drop images or videos here'}
          </p>
          <p className="text-sm text-gray-400 mb-4">or</p>
          <button
            type="button"
            onClick={()=>fileInputRef.current?.click()}
            disabled={uploading}
            className="btn-primary disabled:opacity-50"
          >
            Browse Files
          </button>
        </div>

        {/* Media Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {media.map((item, index) => (
            <div
              key={item.id}
              className="relative group glossy-card rounded-xl overflow-hidden aspect-square"
              draggable
              onDragStart={(e)=>e.dataTransfer.setData('index', index)}
              onDragOver={(e)=>e.preventDefault()}
              onDrop={(e)=>{
                e.preventDefault()
                const fromIndex = parseInt(e.dataTransfer.getData('index'))
                reorderMedia(fromIndex, index)
              }}
            >
              {item.type === 'video' ? (
                <video
                  src={`${item.url}#t=0.1`}
                  className="w-full h-full object-cover"
                  muted
                  loop
                  preload="metadata"
                  onMouseEnter={(e)=>e.target.play()}
                  onMouseLeave={(e)=>e.target.pause()}
                />
              ) : (
                <img
                  src={item.url}
                  alt={`Media ${index+1}`}
                  className="w-full h-full object-cover"
                  onError={(e)=>{
                    e.currentTarget.onerror=null
                    e.currentTarget.src='https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80'
                  }}
                />
              )}

              {/* Overlay controls */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <div className="text-xs text-white bg-black/50 px-2 py-1 rounded absolute top-2 left-2">
                  #{index + 1}
                </div>
                <button
                  onClick={()=>deleteMedia(item.id)}
                  className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {media.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            No media uploaded yet. Upload images or videos to showcase this package.
          </div>
        )}

        <div className="mt-8 p-4 bg-gray-800/50 rounded-lg text-sm text-gray-400">
          <strong>Tip:</strong> Drag items to reorder. The first item will be the thumbnail on the packages page.
        </div>

        <div className="mt-6">
          <Link to="/admin/packages" className="btn-primary">
            Done
          </Link>
        </div>
      </div>
    </section>
  )
}
