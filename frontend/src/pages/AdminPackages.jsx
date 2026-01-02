import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useToast } from '../context/ToastContext'
import { useConfirm } from '../context/ConfirmContext'
import { Edit, Trash2, Image, MapPin, Clock } from 'lucide-react'

export default function AdminPackages(){
  const { success, error: showError } = useToast()
  const { confirm } = useConfirm()
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('all') // all, active, inactive

  useEffect(()=>{
    loadPackages()
  },[])

  const loadPackages = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token');
      const res = await fetch('/api/packages', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if(!res.ok) throw new Error('Failed to load packages')
      const data = await res.json()
      setPackages(data)
      setError(null)
    } catch(err) {
      setError(err.message)
      setPackages([])
    } finally {
      setLoading(false)
    }
  }

  const toggleStatus = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active'
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/packages/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type':'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      })
      if(!res.ok) throw new Error('Failed to update status')
      
      setPackages(prev => prev.map(pkg => 
        pkg.id === id ? {...pkg, status: newStatus} : pkg
      ))
      success(`Package ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`)
    } catch(err) {
      showError('Error updating status: ' + err.message)
    }
  }

  const deletePackage = async (id) => {
    if(!await confirm('Are you sure you want to delete this package?')) return
    
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/packages/${id}`, { 
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if(!res.ok) throw new Error('Failed to delete package')
      
      setPackages(prev => prev.filter(pkg => pkg.id !== id))
      success('Package deleted successfully')
    } catch(err) {
      showError('Error deleting package: ' + err.message)
    }
  }

  const filteredPackages = packages.filter(pkg => {
    if(filter === 'all') return true
    return pkg.status === filter
  })

  if(loading) return (
    <section className="py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center">Loading packages...</div>
      </div>
    </section>
  )

  return (
    <section className="py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">Package Management</h1>
          <Link to="/admin/packages/new" className="btn-primary w-full sm:w-auto text-center">
            + Create Package
          </Link>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-300">
            {error} (Using mock data)
          </div>
        )}

        <div className="mb-6 flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
          <button 
            onClick={()=>setFilter('all')} 
            className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap flex-shrink-0 ${filter==='all'?'bg-cuckoo-red text-white shadow':'bg-gray-800 text-gray-300 hover:text-white'}`}
          >
            All ({packages.length})
          </button>
          <button 
            onClick={()=>setFilter('active')} 
            className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap flex-shrink-0 ${filter==='active'?'bg-cuckoo-red text-white shadow':'bg-gray-800 text-gray-300 hover:text-white'}`}
          >
            Active ({packages.filter(p=>p.status==='active').length})
          </button>
          <button 
            onClick={()=>setFilter('inactive')} 
            className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap flex-shrink-0 ${filter==='inactive'?'bg-cuckoo-red text-white shadow':'bg-gray-800 text-gray-300 hover:text-white'}`}
          >
            Inactive ({packages.filter(p=>p.status==='inactive').length})
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPackages.map(pkg => (
            <div key={pkg.id} className="bg-gray-900 rounded-xl overflow-hidden border border-gray-800 hover:border-gray-700 transition-all group flex flex-col">
              <div className="p-4 flex-grow">
                <div className="flex justify-between items-start gap-2 mb-2">
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold text-white truncate">{pkg.title}</h3>
                    <div className="text-sm text-gray-400 truncate">{pkg.destination}</div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-cuckoo-red font-bold">₹{pkg.price_per_head}</div>
                    <div className="text-xs text-gray-400">/head</div>
                  </div>
                </div>
                
                <div className="flex items-center text-sm text-gray-400 mb-4 gap-3">
                  <span className="px-2 py-1 bg-gray-800 rounded text-xs">
                    {pkg.type}
                  </span>
                  <span>{pkg.duration}</span>
                </div>

                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-800">
                  <button 
                    onClick={()=>toggleStatus(pkg.id, pkg.status)}
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      pkg.status==='active' 
                        ? 'bg-green-900/30 text-green-400 border border-green-800' 
                        : 'bg-gray-800 text-gray-400 border border-gray-700'
                    }`}
                  >
                    {pkg.status==='active' ? 'Active' : 'Inactive'}
                  </button>
                  
                  <div className="flex gap-2">
                    <Link 
                      to={`/admin/packages/${pkg.id}/edit`}
                      className="p-2 bg-blue-900/20 text-blue-400 rounded hover:bg-blue-900/40 transition-colors"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </Link>
                    <Link 
                      to={`/admin/packages/${pkg.id}/media`}
                      className="p-2 bg-purple-900/20 text-purple-400 rounded hover:bg-purple-900/40 transition-colors"
                      title="Media"
                    >
                      <Image className="w-4 h-4" />
                    </Link>
                    <button 
                      onClick={()=>deletePackage(pkg.id)}
                      className="p-2 bg-red-900/20 text-red-400 rounded hover:bg-red-900/40 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredPackages.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            No packages found. {filter !== 'all' && 'Try changing the filter.'}
          </div>
        )}
      </div>
    </section>
  )
}
