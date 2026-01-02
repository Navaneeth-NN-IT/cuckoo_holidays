import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useToast } from '../context/ToastContext'

export default function PackageForm(){
  const navigate = useNavigate()
  const { id } = useParams()
  const { success, error: showError } = useToast()
  const isEdit = !!id

  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const [formData, setFormData] = useState({
    title: '',
    destination: '',
    description: '',
    type: 'domestic',
    duration: '',
    price_per_head: '',
    overview: '',
    highlights: [''],
    inclusions: [''],
    exclusions: [''],
    status: 'active'
  })

  useEffect(()=>{
    if(isEdit) loadPackage()
  },[id])

  const loadPackage = async () => {
    try {
      const res = await fetch(`/api/packages/${id}`)
      if(!res.ok) throw new Error('Package not found')
      const data = await res.json()
      setFormData({
        ...data,
        description: data.description || '',
        highlights: data.highlights || [''],
        inclusions: data.inclusions || [''],
        exclusions: data.exclusions || ['']
      })
      setLoading(false)
    } catch(err) {
      setError(err.message)
      setLoading(false)
    }
  }

  const handleChange = (field, value) => {
    setFormData(prev => ({...prev, [field]: value}))
  }

  const handleArrayChange = (field, index, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }))
  }

  const addArrayItem = (field) => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }))
  }

  const removeArrayItem = (field, index) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError(null)

    try {
      // Clean up empty array items
      const cleanData = {
        ...formData,
        highlights: formData.highlights.filter(h => h.trim()),
        inclusions: formData.inclusions.filter(i => i.trim()),
        exclusions: formData.exclusions.filter(e => e.trim())
      }

      const url = isEdit ? `/api/packages/${id}` : '/api/packages'
      const method = isEdit ? 'PUT' : 'POST'
      const token = localStorage.getItem('token');

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(cleanData)
      })

      if(!res.ok) throw new Error('Failed to save package')
      
      const savedPackage = await res.json()
      success(`Package ${isEdit ? 'updated' : 'created'} successfully`)
      navigate(`/admin/packages/${savedPackage.id}/media`)
    } catch(err) {
      setError(err.message)
      showError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if(loading) return (
    <section className="py-6">
      <div className="max-w-4xl mx-auto px-4">Loading package...</div>
    </section>
  )

  return (
    <section className="py-6">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8">
          {isEdit ? 'Edit Package' : 'Create New Package'}
        </h1>

        {error && (
          <div className="mb-4 p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2">Package Title *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e)=>handleChange('title', e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cuckoo-red"
                placeholder="e.g., Goa Beach Retreat"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Destination *</label>
              <input
                type="text"
                required
                value={formData.destination}
                onChange={(e)=>handleChange('destination', e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cuckoo-red"
                placeholder="e.g., Goa, India"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">Description (Overview)</label>
              <textarea
                value={formData.description}
                onChange={(e)=>handleChange('description', e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cuckoo-red h-24"
                placeholder="Enter a detailed description of the package..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Type *</label>
              <select
                required
                value={formData.type}
                onChange={(e)=>handleChange('type', e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cuckoo-red"
              >
                <option value="domestic">Domestic</option>
                <option value="international">International</option>
                <option value="college">College Trip</option>
                <option value="corporate">Corporate</option>
                <option value="adventure">Adventure</option>
                <option value="pilgrimage">Pilgrimage</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Duration *</label>
              <input
                type="text"
                required
                value={formData.duration}
                onChange={(e)=>handleChange('duration', e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cuckoo-red"
                placeholder="e.g., 4 Days 3 Nights"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Price per Head (₹) *</label>
              <input
                type="number"
                required
                min="0"
                value={formData.price_per_head}
                onChange={(e)=>handleChange('price_per_head', e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cuckoo-red"
                placeholder="e.g., 15000"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Status</label>
              <select
                value={formData.status}
                onChange={(e)=>handleChange('status', e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cuckoo-red"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Overview *</label>
            <textarea
              required
              rows="4"
              value={formData.overview}
              onChange={(e)=>handleChange('overview', e.target.value)}
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cuckoo-red"
              placeholder="Describe the package..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Highlights</label>
            {formData.highlights.map((highlight, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={highlight}
                  onChange={(e)=>handleArrayChange('highlights', index, e.target.value)}
                  className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cuckoo-red"
                  placeholder="e.g., Beach activities and water sports"
                />
                {formData.highlights.length > 1 && (
                  <button
                    type="button"
                    onClick={()=>removeArrayItem('highlights', index)}
                    className="px-3 py-2 bg-red-900/30 text-red-400 rounded-lg hover:bg-red-900/50"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={()=>addArrayItem('highlights')}
              className="text-sm text-cuckoo-red hover:text-red-400"
            >
              + Add Highlight
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Inclusions</label>
            {formData.inclusions.map((inclusion, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={inclusion}
                  onChange={(e)=>handleArrayChange('inclusions', index, e.target.value)}
                  className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cuckoo-red"
                  placeholder="e.g., Accommodation in 3-star hotels"
                />
                {formData.inclusions.length > 1 && (
                  <button
                    type="button"
                    onClick={()=>removeArrayItem('inclusions', index)}
                    className="px-3 py-2 bg-red-900/30 text-red-400 rounded-lg hover:bg-red-900/50"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={()=>addArrayItem('inclusions')}
              className="text-sm text-cuckoo-red hover:text-red-400"
            >
              + Add Inclusion
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Exclusions</label>
            {formData.exclusions.map((exclusion, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={exclusion}
                  onChange={(e)=>handleArrayChange('exclusions', index, e.target.value)}
                  className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cuckoo-red"
                  placeholder="e.g., Personal expenses and tips"
                />
                {formData.exclusions.length > 1 && (
                  <button
                    type="button"
                    onClick={()=>removeArrayItem('exclusions', index)}
                    className="px-3 py-2 bg-red-900/30 text-red-400 rounded-lg hover:bg-red-900/50"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={()=>addArrayItem('exclusions')}
              className="text-sm text-cuckoo-red hover:text-red-400"
            >
              + Add Exclusion
            </button>
          </div>

          <div className="flex gap-4 pt-6 border-t border-gray-800">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving...' : (isEdit ? 'Update Package' : 'Create Package')}
            </button>
            <button
              type="button"
              onClick={()=>navigate('/admin/packages')}
              className="px-6 py-2 border border-gray-700 rounded-full hover:bg-gray-800"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
