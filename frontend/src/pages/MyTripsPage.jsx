import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { CheckCircle, PlayCircle, Calendar, XCircle, Crown, User, MapPin, ArrowRight, Edit2, Check, X } from 'lucide-react'
import ReviewModal from '../components/ReviewModal'
import { formatDate } from '../utils/dateUtils'

export default function MyTripsPage() {
  const { user, role, loading: authLoading, login } = useAuth()
  const { error: toastError } = useToast()
  const navigate = useNavigate()
  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeFilter, setActiveFilter] = useState('all') // all, upcoming, ongoing, completed
  
  const [reviewTrip, setReviewTrip] = useState(null)
  const [showReviewModal, setShowReviewModal] = useState(false)

  const [isEditingName, setIsEditingName] = useState(false)
  const [newName, setNewName] = useState('')
  const [updatingName, setUpdatingName] = useState(false)

  useEffect(() => {
    if (user?.name) {
      setNewName(user.name)
    }
  }, [user])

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

  useEffect(() => {
    if (authLoading) return
    if (role !== 'user' || !user) {
      navigate('/register')
      return
    }
    fetchUserTrips()
  }, [user, role, authLoading])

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
        
        // Check for unreviewed completed trips
        const unreviewedTrip = data.data.find(t => 
          t.status === 'completed' && !t.has_reviewed
        )
        if (unreviewedTrip) {
          setReviewTrip(unreviewedTrip)
          setShowReviewModal(true)
        }
      } else {
        setError(data.error || 'Failed to load trips')
      }
    } catch (err) {
      setError('Error loading trips: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const getFilteredTrips = () => {
    if (activeFilter === 'all') return trips
    const targetStatus = activeFilter === 'upcoming' ? 'scheduled' : activeFilter
    return trips.filter(trip => trip.status === targetStatus)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-900/20 text-green-400 border-green-800'
      case 'ongoing':
        return 'bg-yellow-900/20 text-yellow-400 border-yellow-800'
      case 'scheduled':
        return 'bg-blue-900/20 text-blue-400 border-blue-800'
      case 'cancelled':
        return 'bg-red-900/20 text-red-400 border-red-800'
      default:
        return 'bg-gray-900/20 text-gray-400 border-gray-800'
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return <span className="flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Completed</span>
      case 'ongoing':
        return <span className="flex items-center gap-1"><PlayCircle className="w-3 h-3" /> Ongoing</span>
      case 'scheduled':
        return <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> Upcoming</span>
      case 'cancelled':
        return <span className="flex items-center gap-1"><XCircle className="w-3 h-3" /> Cancelled</span>
      default:
        return status
    }
  }

  const getRoleColor = (role) => {
    return role === 'leader' ? 'text-cuckoo-red' : 'text-blue-400'
  }

  const filteredTrips = getFilteredTrips()

  if (loading) {
    return (
      <section className="pb-24">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center">
            <p className="text-gray-400">Loading your trips...</p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="pb-24">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-cuckoo-red font-bold tracking-widest uppercase mb-2">Dashboard</h2>
          <h3 className="text-4xl font-serif font-bold text-white mb-4">My Trips</h3>
          <div className="flex items-center gap-2 text-gray-400">
            <span>Welcome back,</span>
            {isEditingName ? (
              <div className="flex items-center gap-2">
                <input 
                  type="text" 
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="bg-gray-900 border border-gray-700 rounded px-2 py-1 text-white focus:outline-none focus:border-cuckoo-red"
                  autoFocus
                />
                <button 
                  onClick={handleUpdateName}
                  disabled={updatingName}
                  className="p-1 bg-green-900/30 text-green-400 rounded-full hover:bg-green-900/50 transition-colors"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => {
                    setIsEditingName(false)
                    setNewName(user?.name || '')
                  }}
                  className="p-1 bg-red-900/30 text-red-400 rounded-full hover:bg-red-900/50 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 group">
                <span className="text-cuckoo-red">{user?.name}</span>
                <button 
                  onClick={() => setIsEditingName(true)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-gray-500 hover:text-white"
                  title="Edit Name"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-900/30 border border-red-700 rounded-lg text-red-400">
            {error}
          </div>
        )}

        {/* Filters */}
        <div className="mb-8 flex flex-wrap gap-2 border-b border-gray-700 pb-4 justify-center sm:justify-start">
          {['all', 'upcoming', 'ongoing', 'completed'].map(filter => {
            const count = trips.filter(t => {
              if (filter === 'all') return true
              const targetStatus = filter === 'upcoming' ? 'scheduled' : filter
              return t.status === targetStatus
            }).length

            return (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-4 py-2 rounded-full uppercase tracking-widest text-xs font-bold transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-cuckoo-red/50 ${
                  activeFilter === filter
                    ? 'bg-cuckoo-red text-white scale-105 shadow-lg'
                    : 'bg-gray-900 text-gray-300 hover:text-white hover:scale-105 active:scale-95'
                }`}
                style={{ minWidth: 110 }}
              >
                {filter === 'all' ? 'All Trips' : filter.charAt(0).toUpperCase() + filter.slice(1)}
                ({count})
              </button>
            )
          })}
        </div>

        {/* Trips List */}
        {filteredTrips.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-400 text-lg mb-4">No trips found</p>
            <Link to="/trips" className="btn-primary inline-block">Browse Available Trips</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTrips.map(trip => (
              <Link
                key={trip.id}
                to={`/user/trips/${trip.id}`}
                className="group glossy-card rounded-2xl overflow-hidden hover:scale-[1.03] active:scale-100 transition-transform shadow-lg hover:shadow-2xl focus:shadow-2xl focus:outline-none bg-gradient-to-br from-zinc-900 via-zinc-800 to-black border border-white/5"
                tabIndex={0}
              >
                {/* Card Content */}
                <div className="p-5 sm:p-6 h-full flex flex-col">
                  {/* Status Badge */}
                  <div className="mb-3">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(trip.status)}`}>
                      {getStatusBadge(trip.status)}
                    </span>
                  </div>

                  {/* Trip Name */}
                  <h4 className="text-lg sm:text-xl font-bold text-white mb-2 group-hover:text-cuckoo-red transition-colors line-clamp-2">
                    {trip.trip_name}
                  </h4>

                  {/* Trip Code & Role */}
                  <div className="text-xs text-gray-400 mb-4">
                    <div>Code: <span className="font-mono font-bold text-gray-300">{trip.trip_code}</span></div>
                    <div className="flex items-center gap-1 mt-1">
                      Your Role: 
                      <span className={`font-bold flex items-center gap-1 ${getRoleColor(trip.role_in_trip)}`}>
                        {trip.role_in_trip === 'leader' ? <><Crown className="w-3 h-3" /> Leader</> : <><User className="w-3 h-3" /> Member</>}
                      </span>
                    </div>
                  </div>

                  {/* Destination */}
                  {trip.destination && (
                    <p className="text-gray-300 text-sm mb-4 flex items-center gap-1"><MapPin className="w-3 h-3" /> {trip.destination}</p>
                  )}

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-400 mb-4 flex-1">
                    <div>
                      <span className="text-gray-500 block">Duration</span>
                      <span className="text-white font-bold">{trip.total_days}D/{trip.total_nights}N</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Travelers</span>
                      <span className="text-white font-bold">{trip.participant_count || 0} people</span>
                    </div>
                  </div>

                  {/* Dates */}
                  <div className="text-xs text-gray-400 mb-4 pb-4 border-b border-gray-700 flex items-start gap-1">
                    <Calendar className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    <div>
                      <div>{formatDate(trip.start_date)}</div>
                      <div>to {formatDate(trip.end_date)}</div>
                    </div>
                  </div>

                  {/* CTA */}
                  <button className="text-cuckoo-red hover:text-red-400 font-bold uppercase tracking-widest text-xs transition-colors flex items-center gap-1 mt-auto">
                    View Details <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Quick Links */}
        {trips.length > 0 && (
          <div className="mt-12 pt-8 border-t border-gray-700">
            <h4 className="text-lg font-bold text-white mb-4">Quick Links</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link to="/dashboard" className="p-4 bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors">
                <div className="text-cuckoo-red font-bold mb-1">Dashboard</div>
                <div className="text-sm text-gray-400">View your account overview</div>
              </Link>
              <Link to="/trips" className="p-4 bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors">
                <div className="text-cuckoo-red font-bold mb-1">Browse Trips</div>
                <div className="text-sm text-gray-400">Explore available trips</div>
              </Link>
            </div>
          </div>
        )}
      </div>

      {reviewTrip && (
        <ReviewModal 
          isOpen={showReviewModal}
          onClose={() => setShowReviewModal(false)}
          tripId={reviewTrip.id}
          onSuccess={() => {
            setShowReviewModal(false)
            setReviewTrip(null)
            fetchUserTrips()
          }}
        />
      )}
    </section>
  )
}
