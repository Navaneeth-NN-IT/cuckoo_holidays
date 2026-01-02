import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Map, Ticket, Globe, Package, Image as ImageIcon, MapPin, Crown, User, ArrowRight, Calendar, CheckCircle, Briefcase, Plus, Edit2, Check, X } from 'lucide-react'

export default function UserDashboard(){
  const { user, role, loading, login } = useAuth()
  const { error: toastError } = useToast()
  const navigate = useNavigate()
  const [trips, setTrips] = useState([])
  const [stats, setStats] = useState({
    upcoming: 0,
    ongoing: 0,
    completed: 0
  })
  
  const [isEditingName, setIsEditingName] = useState(false)
  const [newName, setNewName] = useState('')
  const [updatingName, setUpdatingName] = useState(false)

  useEffect(() => {
    if (user?.name) {
      setNewName(user.name)
    }
  }, [user])

  useEffect(() => {
    if (loading) return
    if (role !== 'user' || !user) {
      navigate('/register')
      return
    }
    fetchUserTrips()
  }, [user, role, loading])

  const handleUpdateName = async () => {
    if (!newName.trim() || newName === user.name) {
      setIsEditingName(false)
      return
    }

    setUpdatingName(true)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name: newName })
      })
      
      const data = await response.json()
      
      if (data.success) {
        // Update local user context
        login({ ...user, name: newName })
        setIsEditingName(false)
      } else {
        toastError(data.error || 'Failed to update name')
      }
    } catch (err) {
      console.error('Error updating name:', err)
      toastError('Failed to update name')
    } finally {
      setUpdatingName(false)
    }
  }

  const fetchUserTrips = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/auth/user/${user?.id}/trips`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      const data = await response.json()

      if (data.success) {
        setTrips(data.data)
        // Calculate stats
        const stats = {
          upcoming: data.data.filter(t => t.status === 'scheduled').length,
          ongoing: data.data.filter(t => t.status === 'ongoing').length,
          completed: data.data.filter(t => t.status === 'completed').length
        }
        setStats(stats)
      }
    } catch (err) {
      console.error('Error loading trips:', err)
    }
  }

  return (
    <section className="min-h-screen bg-black text-white pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Hero Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 border-b border-gray-800 pb-8">
          <div>
            <h2 className="text-cuckoo-red font-bold tracking-widest uppercase mb-2 text-sm">Dashboard</h2>
            <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-3 mb-2">
              <span className="text-3xl md:text-5xl font-serif font-bold text-white">Welcome back,</span>
              {isEditingName ? (
                <div className="flex items-center gap-2 w-full md:w-auto">
                  <input 
                    type="text" 
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="bg-gray-900 border border-gray-700 rounded px-3 py-1 text-white text-2xl md:text-4xl font-serif focus:outline-none focus:border-cuckoo-red w-full max-w-md"
                    autoFocus
                  />
                  <button 
                    onClick={handleUpdateName}
                    disabled={updatingName}
                    className="p-2 bg-green-900/30 text-green-400 rounded-full hover:bg-green-900/50 transition-colors flex-shrink-0"
                  >
                    <Check className="w-6 h-6" />
                  </button>
                  <button 
                    onClick={() => {
                      setIsEditingName(false)
                      setNewName(user?.name || '')
                    }}
                    className="p-2 bg-red-900/30 text-red-400 rounded-full hover:bg-red-900/50 transition-colors flex-shrink-0"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3 group">
                  <span className="text-3xl md:text-5xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
                    {user?.name || 'Traveler'}
                  </span>
                  <button 
                    onClick={() => setIsEditingName(true)}
                    className="opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity p-2 text-gray-500 hover:text-white"
                    title="Edit Name"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
            <p className="text-gray-400 max-w-xl">Ready for your next adventure? Manage your trips and explore new destinations.</p>
          </div>
          <div className="mt-6 md:mt-0">
            <Link to="/contact" className="btn-primary shadow-lg shadow-red-900/20 hover:shadow-red-900/40 transition-all">
              <Plus className="w-5 h-5" /> Plan New Trip
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          <div className="glossy-card p-6 rounded-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Briefcase className="w-16 h-16 text-white" />
            </div>
            <div className="relative z-10">
              <div className="text-gray-400 text-sm font-medium mb-1">Total Trips</div>
              <div className="text-4xl font-bold text-white">{trips.length}</div>
            </div>
          </div>
          
          <div className="glossy-card p-6 rounded-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Calendar className="w-16 h-16 text-blue-400" />
            </div>
            <div className="relative z-10">
              <div className="text-blue-400 text-sm font-medium mb-1">Upcoming</div>
              <div className="text-4xl font-bold text-white">{stats.upcoming}</div>
            </div>
          </div>

          <div className="glossy-card p-6 rounded-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Map className="w-16 h-16 text-yellow-400" />
            </div>
            <div className="relative z-10">
              <div className="text-yellow-400 text-sm font-medium mb-1">Ongoing</div>
              <div className="text-4xl font-bold text-white">{stats.ongoing}</div>
            </div>
          </div>

          <div className="glossy-card p-6 rounded-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <CheckCircle className="w-16 h-16 text-green-400" />
            </div>
            <div className="relative z-10">
              <div className="text-green-400 text-sm font-medium mb-1">Completed</div>
              <div className="text-4xl font-bold text-white">{stats.completed}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content - Recent Trips */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold text-white">Recent Trips</h3>
              {trips.length > 0 && (
                <Link to="/my-trips" className="text-sm text-cuckoo-red hover:text-white transition-colors flex items-center gap-1">
                  View All <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>

            {trips.length > 0 ? (
              <div className="space-y-4">
                {trips.slice(0, 3).map(trip => (
                  <Link
                    key={trip.id}
                    to={`/user/trips/${trip.id}`}
                    className="block glossy-card rounded-xl p-1 hover:bg-white/5 transition-colors group"
                  >
                    <div className="flex flex-col sm:flex-row gap-4 p-4">
                      {/* Date Box */}
                      <div className="flex-shrink-0 w-full sm:w-24 h-24 bg-gray-800 rounded-lg flex flex-col items-center justify-center border border-gray-700 group-hover:border-gray-600 transition-colors">
                        <span className="text-xs text-gray-400 uppercase">{new Date(trip.start_date).toLocaleString('default', { month: 'short' })}</span>
                        <span className="text-2xl font-bold text-white">{new Date(trip.start_date).getDate()}</span>
                        <span className="text-xs text-gray-500">{new Date(trip.start_date).getFullYear()}</span>
                      </div>
                      
                      {/* Content */}
                      <div className="flex-grow flex flex-col justify-center">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="text-xl font-bold text-white group-hover:text-cuckoo-red transition-colors">
                            {trip.trip_name}
                          </h4>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                            trip.status === 'completed' ? 'bg-green-900/20 text-green-400 border-green-900/50' :
                            trip.status === 'ongoing' ? 'bg-yellow-900/20 text-yellow-400 border-yellow-900/50' :
                            'bg-blue-900/20 text-blue-400 border-blue-900/50'
                          }`}>
                            {trip.status.charAt(0).toUpperCase() + trip.status.slice(1)}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-400 mb-3">
                          <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {trip.destination}</span>
                          <span className="flex items-center gap-1">
                            {trip.role_in_trip === 'leader' ? (
                              <><Crown className="w-4 h-4 text-yellow-500" /> Leader</>
                            ) : (
                              <><User className="w-4 h-4" /> Member</>
                            )}
                          </span>
                        </div>
                      </div>
                      
                      {/* Arrow */}
                      <div className="hidden sm:flex items-center justify-center px-2 text-gray-600 group-hover:text-white transition-colors">
                        <ArrowRight className="w-6 h-6" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="glossy-card rounded-2xl p-12 text-center border-dashed border-2 border-gray-800">
                <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Map className="w-8 h-8 text-gray-600" />
                </div>
                <h4 className="text-xl font-bold text-white mb-2">No trips yet</h4>
                <p className="text-gray-400 mb-6">You haven't joined any trips. Start your journey today!</p>
                <Link to="/trips" className="btn-primary">Browse Available Trips</Link>
              </div>
            )}
          </div>

          {/* Sidebar - Quick Actions */}
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-white">Quick Actions</h3>
            <div className="grid grid-cols-1 gap-4">
              <Link
                to="/join-trip"
                className="glossy-card p-4 rounded-xl flex items-center gap-4 hover:bg-white/5 transition-colors group border-l-4 border-l-cuckoo-red"
              >
                <div className="w-12 h-12 rounded-full bg-red-900/20 flex items-center justify-center text-cuckoo-red group-hover:scale-110 transition-transform">
                  <Ticket className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-white">Join a Trip</h4>
                  <p className="text-sm text-gray-400">Have a code? Join now</p>
                </div>
              </Link>

              <Link
                to="/trips"
                className="glossy-card p-4 rounded-xl flex items-center gap-4 hover:bg-white/5 transition-colors group"
              >
                <div className="w-12 h-12 rounded-full bg-blue-900/20 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                  <Globe className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-white">Browse Trips</h4>
                  <p className="text-sm text-gray-400">Explore destinations</p>
                </div>
              </Link>

              <Link
                to="/packages"
                className="glossy-card p-4 rounded-xl flex items-center gap-4 hover:bg-white/5 transition-colors group"
              >
                <div className="w-12 h-12 rounded-full bg-purple-900/20 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
                  <Package className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-white">Packages</h4>
                  <p className="text-sm text-gray-400">View tour packages</p>
                </div>
              </Link>

              <Link
                to="/gallery"
                className="glossy-card p-4 rounded-xl flex items-center gap-4 hover:bg-white/5 transition-colors group"
              >
                <div className="w-12 h-12 rounded-full bg-pink-900/20 flex items-center justify-center text-pink-400 group-hover:scale-110 transition-transform">
                  <ImageIcon className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-white">Gallery</h4>
                  <p className="text-sm text-gray-400">Trip memories</p>
                </div>
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
