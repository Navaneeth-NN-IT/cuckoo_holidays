import React, { useState, useEffect, useRef } from 'react'
import Modal from '../components/Modal';
import ImageLightbox from '../components/ImageLightbox';
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useConfirm } from '../context/ConfirmContext'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import { ClipboardList, Users, Map as MapIcon, Hotel, Utensils, CreditCard, Crown, User, Leaf, UtensilsCrossed, FileText, ArrowLeft, CheckCircle, Circle, AlertCircle, Image as ImageIcon, Star, MapPin, Car, ChevronLeft, ChevronRight, Play, Ticket } from 'lucide-react'
import MemoriesTab from '../components/MemoriesTab'
import TripReviewsTab from '../components/TripReviewsTab'
import TripSummary from '../components/TripSummary'
import TripRecap from '../components/TripRecap'
import TripTimer from '../components/TripTimer'
import ReviewModal from '../components/ReviewModal'
import InvoiceTemplate from '../components/InvoiceTemplate'
import { formatDate } from '../utils/dateUtils'

export default function UserTripDetailsPage() {
  const { tripId } = useParams()
  const { user, role, loading: authLoading } = useAuth()
  const { success, error: toastError } = useToast()
  const { confirm } = useConfirm()
  const navigate = useNavigate()
  const invoiceRef = useRef(null)
  const tabsRef = useRef(null)

  const [trip, setTrip] = useState(null)
  const [members, setMembers] = useState([])
  const [userRole, setUserRole] = useState(null)
  const [foodPreferences, setFoodPreferences] = useState([])
  const [foodPlans, setFoodPlans] = useState([])
  const [payment, setPayment] = useState(null)
  const [memberPayments, setMemberPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('overview')
  const [itinerary, setItinerary] = useState([])
  const [places, setPlaces] = useState([])
  const [activities, setActivities] = useState([])
  const [accommodation, setAccommodation] = useState([])
  const [transport, setTransport] = useState(null)
  const [foodCounts, setFoodCounts] = useState({})

  // Missing Info Modal State
  const [showMissingInfoModal, setShowMissingInfoModal] = useState(false)
  const [missingInfoData, setMissingInfoData] = useState({
    emergency_contact: '',
    needsFoodPreference: false
  })
  const [currentUserParticipantId, setCurrentUserParticipantId] = useState(null)

  // Lightbox State
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxImages, setLightboxImages] = useState([])
  const [lightboxIndex, setLightboxIndex] = useState(0)
  
  // Trip Recap State
  const [showRecap, setShowRecap] = useState(false)
  
  // Review Modal State
  const [showReviewModal, setShowReviewModal] = useState(false)

  const openLightbox = (images, index) => {
    setLightboxImages(images)
    setLightboxIndex(index)
    setLightboxOpen(true)
  }

  const scrollTabs = (direction) => {
    if (tabsRef.current) {
      const scrollAmount = 200
      tabsRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      })
    }
  }

  useEffect(() => {
    if (authLoading) return
    if (role !== 'user') {
      navigate('/register')
      return
    }
    fetchTripDetails()
  }, [tripId, user, role, authLoading])

  useEffect(() => {
    if (trip?.status === 'completed' && !['memories', 'reviews', 'summary'].includes(activeTab)) {
      setActiveTab('memories');
    }
  }, [trip, activeTab]);

  const fetchTripDetails = async () => {
    try {
      const token = localStorage.getItem('token')
      const headers = { 'Authorization': `Bearer ${token}` }
      
      const response = await fetch(`/api/trips/${tripId}`, { headers })
      const data = await response.json()

      if (data.success) {
        const tripData = data.data
        setTrip(tripData)

        // Check if review is needed
        if (tripData.status === 'completed' && !tripData.has_reviewed) {
          setShowReviewModal(true)
        }

        // Get members first to determine user's role
        const membersResponse = await fetch(`/api/users/trips/${tripId}/members`, { headers })
        const membersData = await membersResponse.json()
        if (membersData.success) {
          setMembers(membersData.data)
          
          // Find and set user's role from members list
          const currentUserMember = membersData.data.find(m => m.id === user?.id)
          if (currentUserMember) {
            setUserRole(currentUserMember.role_in_trip)
          }
        }

        // Fetch itinerary, places, activities, and accommodation for new tabs
        try {
          const [itRes, plRes, actRes, accRes] = await Promise.all([
            fetch(`/api/trips/${tripId}/itinerary`, { headers }),
            fetch(`/api/trips/${tripId}/places`, { headers }),
            fetch(`/api/trips/${tripId}/activities`, { headers }),
            fetch(`/api/trips/${tripId}/accommodation`, { headers })
          ])
          const [itData, plData, actData, accData] = await Promise.all([
            itRes.json(), plRes.json(), actRes.json(), accRes.json()
          ])
          if (itData.success) setItinerary(itData.data || [])
          if (plData.success) setPlaces(plData.data || [])
          if (actData.success) setActivities(actData.data || [])
          if (accData.success) setAccommodation(accData.data || [])
        } catch (subErr) {
          console.error('Error fetching itinerary or accommodation:', subErr)
        }

        // Get transport details
        try {
          const transRes = await fetch(`/api/trips/${tripId}/transport`, { headers })
          const transData = await transRes.json()
          if (transData.success) setTransport(transData.data)
        } catch (e) {
          console.error('Error fetching transport:', e)
        }

        // Get user's payment status
        const paymentResponse = await fetch(`/api/trips/${tripId}/member-payments/${user?.id}`, { headers })
        const paymentData = await paymentResponse.json()
        if (paymentData.success) {
          setPayment(paymentData.data)
        }

        // If leader, fetch all member payments overview
        if (userRole === 'leader' || (membersData.success && membersData.data.find(m => m.id === user?.id && m.role_in_trip === 'leader'))) {
          try {
            const mpRes = await fetch(`/api/trips/${tripId}/member-payments`, { headers })
            const mpData = await mpRes.json()
            if (mpData.success) setMemberPayments(mpData.data || [])

            // Fetch food counts for leader
            const fcRes = await fetch(`/api/trips/${tripId}/food-preferences`, { headers })
            const fcData = await fcRes.json()
            if (fcData.success) setFoodCounts(fcData.data || {})
          } catch (e) {
            console.error('Error fetching member payments overview:', e)
          }
        }

        // Get food plans
        const foodResponse = await fetch(`/api/trips/${tripId}/food-plans`, { headers })
        const foodData = await foodResponse.json()
        let currentFoodPlans = []
        if (foodData.success) {
          setFoodPlans(foodData.data)
          currentFoodPlans = foodData.data
        }

        // Get food preferences
        // If leader, get ALL preferences to populate the summary table
        // If member, get only their own preferences
        const isLeader = userRole === 'leader' || (membersData.success && membersData.data.find(m => m.id === user?.id && m.role_in_trip === 'leader'));
        
        const prefUrl = isLeader 
            ? `/api/trips/${tripId}/food-preferences/all`
            : `/api/trips/${tripId}/food-preferences/${user?.id}`;

        const prefResponse = await fetch(prefUrl, { headers })
        const prefData = await prefResponse.json()
        let currentPreferences = []
        if (prefData.success) {
          setFoodPreferences(prefData.data)
          currentPreferences = prefData.data
        }

        // Check for missing info (Emergency Contact & Food Preferences)
        if (membersData.success) {
          const currentUserMember = membersData.data.find(m => m.id === user?.id)
          if (currentUserMember) {
            setCurrentUserParticipantId(currentUserMember.participant_id)
            
            const emergencyContact = currentUserMember.emergency_contact ? currentUserMember.emergency_contact.trim() : '';
            const userPhone = user?.phone ? user.phone.trim() : '';
            
            let isEmergencyInvalid = !emergencyContact;
            let invalidReason = '';

            if (!isEmergencyInvalid) {
                if (emergencyContact === userPhone) {
                    isEmergencyInvalid = true;
                    invalidReason = 'Emergency contact cannot be your own number.';
                } else {
                    const otherMember = membersData.data.find(m => m.id !== user?.id && m.phone && m.phone.trim() === emergencyContact);
                    if (otherMember) {
                        isEmergencyInvalid = true;
                        invalidReason = `Emergency contact cannot be another trip member (${otherMember.name}).`;
                    }
                }
            }
            
            // Check if user has any unset food preferences for existing plans
            // We check if for every plan, there is a preference record for this user
            const hasUnsetFood = currentFoodPlans.length > 0 && currentFoodPlans.some(plan => {
              const pref = currentPreferences.find(p => 
                (p.food_plan_id === plan.id || p.id === plan.id) && 
                (p.user_id ? p.user_id === user?.id : true)
              )
              return !pref || (!pref.preference && !pref.value)
            })

            if (isEmergencyInvalid || hasUnsetFood) {
              setMissingInfoData({
                emergency_contact: currentUserMember.emergency_contact || '',
                needsFoodPreference: hasUnsetFood,
                emergencyError: invalidReason,
                isEmergencyInvalid: isEmergencyInvalid
              })
              setShowMissingInfoModal(true)
            }
          }
        }

        // Refresh food counts if leader (to ensure updates are reflected)
        if (isLeader) {
            const fcRes = await fetch(`/api/trips/${tripId}/food-preferences`, { headers })
            const fcData = await fcRes.json()
            if (fcData.success) setFoodCounts(fcData.data || {})
        }
      } else {
        setError(data.error || 'Trip not found')
      }
    } catch (err) {
      setError('Error loading trip: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateFoodPreference = async (foodPlanId, preference) => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/trips/${tripId}/food-preferences/${user?.id}`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ food_plan_id: foodPlanId, preference })
      })

      const data = await response.json()

      if (data.success) {
        fetchTripDetails()
      } else {
        toastError(data.error || 'Failed to update preference')
      }
    } catch (err) {
      toastError('Error updating preference: ' + err.message)
    }
  }

  const handleRemoveMember = async (participantId) => {
    if (!await confirm('Are you sure you want to remove this member?')) return

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/users/trips/${tripId}/members/${participantId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (data.success) {
        success('Member removed successfully')
        fetchTripDetails()
      } else {
        toastError(data.error || 'Failed to remove member')
      }
    } catch (err) {
      toastError('Error removing member: ' + err.message)
    }
  }

  const handleUpdateMissingInfo = async (e) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('token')
      let updated = false
      
      // Update Emergency Contact if changed
      if (missingInfoData.isEmergencyInvalid && missingInfoData.emergency_contact) {
        const response = await fetch(`/api/trips/${tripId}/participants/${currentUserParticipantId}/details`, {
          method: 'PATCH',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ emergency_contact: missingInfoData.emergency_contact })
        })
        const data = await response.json()
        if (!data.success) {
          throw new Error(data.error || 'Failed to update emergency contact')
        }
        updated = true

        // Update local state for members
        setMembers(prev => prev.map(m => {
            if (m.participant_id === currentUserParticipantId) {
                return { ...m, emergency_contact: missingInfoData.emergency_contact }
            }
            return m
        }))
      }

      setShowMissingInfoModal(false)
      
      if (updated) {
        success('Information updated successfully')
      }
      
      if (missingInfoData.needsFoodPreference) {
        setActiveTab('food')
        // Scroll to tabs
        if (tabsRef.current) {
          tabsRef.current.scrollIntoView({ behavior: 'smooth' })
        }
      } else if (updated) {
        // Only refresh if we updated something and don't need to go to food tab
        fetchTripDetails()
      }
      
    } catch (err) {
      toastError(err.message)
    }
  }

  const handlePaymentInputChange = (memberId, newAmount) => {
    setMemberPayments(prev => prev.map(mp => {
      if (mp.user_id === memberId) {
        return { ...mp, amount_paid: newAmount }
      }
      return mp
    }))
  }

  const handleUpdatePaymentStatus = async (memberId, newStatus) => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/users/trips/${tripId}/payments/${memberId}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ payment_status: newStatus })
      })
      const data = await response.json()
      if (data.success) {
        fetchTripDetails()
      } else {
        toastError(data.error || 'Failed to update payment status')
      }
    } catch (err) {
      toastError('Error updating payment status: ' + err.message)
    }
  }

  const handleUpdatePaymentAmount = async (memberId, newAmount) => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/users/trips/${tripId}/payments/${memberId}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ amount_paid: newAmount })
      })
      const data = await response.json()
      if (data.success) {
        fetchTripDetails()
      } else {
        toastError(data.error || 'Failed to update payment amount')
      }
    } catch (err) {
      toastError('Error updating payment amount: ' + err.message)
    }
  }

  const handleLeaveTrip = async () => {
    if (!await confirm('Are you sure you want to leave this trip? This action cannot be undone and your data (preferences, payments) will be removed.')) {
      return
    }

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/trips/${tripId}/leave`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`
        }
      })
      const data = await response.json()
      if (data.success) {
        success('You have left the trip')
        navigate('/my-trips')
      } else {
        toastError(data.error || 'Failed to leave trip')
      }
    } catch (err) {
      toastError(err.message)
    }
  }

  const handleDownloadInvoice = async () => {
    if (!invoiceRef.current) return
    
    try {
      const canvas = await html2canvas(invoiceRef.current, {
        scale: 2, // Higher quality
        backgroundColor: '#111827', // Match dark theme
        useCORS: true // For images
      })
      
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
      pdf.save(`Invoice_${trip.trip_code}_${new Date().toISOString().split('T')[0]}.pdf`)
    } catch (err) {
      console.error('Error generating invoice:', err)
      toastError('Failed to generate invoice')
    }
  }

  if (loading) {
    return (
      <section className="pb-24">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-gray-400">Loading trip details...</p>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="pb-24">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold mb-4 text-red-400">Error</h2>
          <p className="text-gray-400 mb-6">{error}</p>
          <Link to="/my-trips" className="btn-primary inline-block">Back to My Trips</Link>
        </div>
      </section>
    )
  }

  if (!trip) return null

  return (
    <section className="pb-24 pt-24">
      <div className="max-w-5xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <Link to="/my-trips" className="text-sm text-gray-300 hover:text-white mb-4 inline-flex items-center gap-2"><ArrowLeft className="w-4 h-4" /> Back to My Trips</Link>
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-cuckoo-red font-bold tracking-widest uppercase mb-2">Trip</h2>
              <h3 className="text-4xl font-serif font-bold text-white">{trip.trip_name}</h3>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className={`inline-block px-4 py-2 rounded-full text-sm font-bold ${
                trip.status === 'completed' ? 'bg-green-900/30 text-green-400' :
                trip.status === 'ongoing' ? 'bg-yellow-900/30 text-yellow-400' :
                'bg-blue-900/30 text-blue-400'
              }`}>
                {trip.status.charAt(0).toUpperCase() + trip.status.slice(1)}
              </span>
              {trip.status === 'completed' && (
                <button 
                  onClick={() => setShowRecap(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full text-sm font-bold hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg animate-pulse"
                >
                  <Play size={16} fill="currentColor" /> Play Recap
                </button>
              )}
              {trip.status !== 'completed' && (
                <button 
                  onClick={handleLeaveTrip}
                  className="text-red-400 hover:text-red-300 text-xs underline mt-1 flex items-center gap-1"
                >
                  <User className="w-3 h-3" /> Leave Trip
                </button>
              )}
            </div>
          </div>
          <p className="text-gray-400 flex items-center gap-2">
            Your Role: 
            <span className="font-bold text-cuckoo-red flex items-center gap-1">
              {userRole === 'leader' ? <><Crown className="w-4 h-4" /> Leader</> : <><User className="w-4 h-4" /> Member</>}
            </span>
          </p>
        </div>

        {/* Trip Timer */}
        <TripTimer 
          startDate={trip.start_date} 
          boardingTime={trip.boarding_time} 
          status={trip.status} 
        />

        {/* Tab Navigation */}
        <div className="relative group mb-8">
          <button 
            onClick={() => scrollTabs('left')}
            className="absolute left-0 top-0 bottom-4 z-10 bg-gradient-to-r from-black via-black/80 to-transparent px-2 text-white opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-0 flex items-center"
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div 
            ref={tabsRef}
            className="flex gap-2 border-b border-gray-700 pb-4 overflow-x-auto scrollbar-hide scroll-smooth"
          >
            {(trip.status === 'completed' 
              ? ['memories', 'reviews', 'summary'] 
              : ['overview', 'members', 'itinerary', 'accommodation', 'transport', 'food', 'payment', 'memories']
            ).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 uppercase tracking-widest text-xs font-bold transition-colors flex items-center gap-2 whitespace-nowrap flex-shrink-0 ${
                  activeTab === tab
                    ? 'text-cuckoo-red border-b-2 border-cuckoo-red'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab === 'overview' && <><ClipboardList className="w-4 h-4" /> Overview</>}
                {tab === 'members' && <><Users className="w-4 h-4" /> Members</>}
                {tab === 'itinerary' && <><MapIcon className="w-4 h-4" /> Itinerary</>}
                {tab === 'accommodation' && <><Hotel className="w-4 h-4" /> Accommodation</>}
                {tab === 'transport' && <><Car className="w-4 h-4" /> Transport</>}
                {tab === 'food' && <><Utensils className="w-4 h-4" /> Food</>}
                {tab === 'payment' && <><CreditCard className="w-4 h-4" /> Payment</>}
                {tab === 'memories' && <><ImageIcon className="w-4 h-4" /> Memories</>}
                {tab === 'reviews' && <><Star className="w-4 h-4" /> Reviews</>}
                {tab === 'summary' && <><FileText className="w-4 h-4" /> Summary</>}
              </button>
            ))}
          </div>

          <button 
            onClick={() => scrollTabs('right')}
            className="absolute right-0 top-0 bottom-4 z-10 bg-gradient-to-l from-black via-black/80 to-transparent px-2 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center"
            aria-label="Scroll right"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Tab Content */}
        <div>
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                <h4 className="text-cuckoo-red font-bold mb-4 uppercase">Trip Details</h4>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-gray-500">Destination:</span>
                    <div className="text-white font-bold">{trip.destination}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Trip Code:</span>
                    <div className="text-white font-mono font-bold">{trip.trip_code}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Duration:</span>
                    <div className="text-white font-bold">{trip.total_days} days / {trip.total_nights} nights</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Dates:</span>
                    <div className="text-white font-bold">
                      {formatDate(trip.start_date)} to {formatDate(trip.end_date)}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-500">Group Size:</span>
                    <div className="text-white font-bold">{members.length} travelers{trip.max_participants > 0 && <span className="text-gray-500 text-sm"> / {trip.max_participants} max</span>}</div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                <h4 className="text-cuckoo-red font-bold mb-4 uppercase">Transport</h4>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-gray-500">Pickup:</span>
                    <div className="text-white font-bold">{trip.pickup_point || 'Not specified'}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Drop:</span>
                    <div className="text-white font-bold">{trip.drop_point || 'Not specified'}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Emergency Contact:</span>
                    <div className="text-white font-bold">{trip.emergency_contact || 'Not specified'}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Members Tab */}
          {activeTab === 'members' && (
            <div className="space-y-6">
              <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                <h4 className="text-cuckoo-red font-bold mb-4 uppercase">Trip Members ({members.length})</h4>
                <div className="space-y-3">
                  {members.map(member => (
                    <div key={member.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-gray-800 rounded-lg gap-3">
                      <div className="flex-1">
                        <div className="font-bold text-white flex items-center gap-2 text-lg">
                          {member.name}
                          {member.role_in_trip === 'leader' && <span className="bg-cuckoo-red/20 text-cuckoo-red px-2 py-0.5 rounded text-xs flex items-center gap-1 border border-cuckoo-red/30"><Crown className="w-3 h-3" /> Leader</span>}
                        </div>
                        <div className="text-sm text-gray-400 mt-1 flex items-center gap-2">
                          <span>{member.phone}</span>
                          {member.email && <span className="hidden sm:inline text-gray-600">•</span>}
                          {member.email && <span className="hidden sm:inline">{member.email}</span>}
                        </div>
                        {member.emergency_contact && (
                          <div className="text-xs text-red-400 mt-1 flex items-center gap-1">
                            <span className="font-semibold">Emergency:</span> {member.emergency_contact}
                          </div>
                        )}
                      </div>
                      {userRole === 'leader' && member.role_in_trip !== 'leader' && (
                        <button
                          onClick={() => handleRemoveMember(member.participant_id)}
                          className="w-full sm:w-auto px-4 py-2 bg-red-900/20 hover:bg-red-900/40 text-red-400 hover:text-red-300 text-sm font-bold rounded transition-colors border border-red-900/30"
                        >
                          Remove Member
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Itinerary Tab */}
          {activeTab === 'itinerary' && (
            <div className="space-y-6">
              {itinerary.length === 0 && places.length === 0 && activities.length === 0 ? (
                <p className="text-gray-400">No itinerary details available yet</p>
              ) : (
                <div className="space-y-6">
                  {/** Group by day for coherent display */}
                  {Array.from(new Set([
                    ...itinerary.map(i => i.day_number),
                    ...places.map(p => p.day_number),
                    ...activities.map(a => a.day_number)
                  ])).sort((a,b) => (a||0) - (b||0)).map(day => {
                    const dayIt = itinerary.filter(i => i.day_number === day)
                    const dayPlaces = places.filter(p => p.day_number === day)
                    const dayActs = activities.filter(a => a.day_number === day)
                    const it = dayIt[0] || {}
                    return (
                      <div key={`day-${day}`} className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-cuckoo-red font-bold uppercase">Day {day}</h4>
                          {it.date && (
                            <span className="text-xs text-gray-400">{formatDate(it.date)}</span>
                          )}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="bg-gray-800 p-4 rounded-lg">
                            <div className="text-gray-500 text-xs uppercase mb-2">Morning</div>
                            <div className="text-white text-sm min-h-[24px]">{it.morning_plan || '—'}</div>
                          </div>
                          <div className="bg-gray-800 p-4 rounded-lg">
                            <div className="text-gray-500 text-xs uppercase mb-2">Afternoon</div>
                            <div className="text-white text-sm min-h-[24px]">{it.afternoon_plan || '—'}</div>
                          </div>
                          <div className="bg-gray-800 p-4 rounded-lg">
                            <div className="text-gray-500 text-xs uppercase mb-2">Evening</div>
                            <div className="text-white text-sm min-h-[24px]">{it.evening_plan || '—'}</div>
                          </div>
                        </div>
                        {it.notes && (
                          <p className="text-xs text-gray-500 mt-3">Note: {it.notes}</p>
                        )}

                        {dayPlaces.length > 0 && (
                          <div className="mt-6">
                            <h5 className="text-white font-bold mb-3">Places</h5>
                            <div className="space-y-2">
                              {dayPlaces.map(pl => (
                                <div key={`place-${pl.id}`} className="bg-gray-800 p-3 rounded-lg">
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <div className="text-white font-semibold">{pl.place_name}</div>
                                      {pl.notes && <div className="text-xs text-gray-400 mt-1">{pl.notes}</div>}
                                    </div>
                                  </div>
                                  <div className="mt-2">
                                    {pl.entry_ticket_required ? (
                                      pl.ticket_included_in_package ? (
                                        <div className="text-xs bg-blue-900/40 border border-blue-700/50 text-blue-300 px-3 py-2 rounded-lg">
                                          <span className="font-medium flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Entry Ticket Included</span>
                                          <span className="block mt-1 text-blue-300/80">Entry ticket is included in your trip package</span>
                                        </div>
                                      ) : (
                                        <div className="text-xs bg-yellow-900/40 border border-yellow-700/50 text-yellow-300 px-3 py-2 rounded-lg">
                                          <span className="font-medium flex items-center gap-1"><Ticket className="w-3 h-3" /> Entry Ticket Required</span>
                                          <span className="block mt-1 text-yellow-300/80">You'll need to pay for entry tickets separately at the venue</span>
                                        </div>
                                      )
                                    ) : (
                                      <div className="text-xs bg-green-900/40 border border-green-700/50 text-green-300 px-3 py-2 rounded-lg">
                                        <span className="font-medium flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Free Entry</span>
                                        <span className="block mt-1 text-green-300/80">No entry ticket required</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {dayActs.length > 0 && (
                          <div className="mt-6">
                            <h5 className="text-white font-bold mb-3">Activities</h5>
                            <div className="space-y-2">
                              {dayActs
                                .slice()
                                .sort((a,b) => (a.start_time || '').localeCompare(b.start_time || ''))
                                .map(act => (
                                  <div key={`act-${act.id}`} className="bg-gray-800 p-3 rounded-lg">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                      <div className="flex-1">
                                        <div className="text-white font-semibold text-base">{act.activity_name}</div>
                                        <div className="text-xs text-gray-400 mt-1 flex flex-wrap gap-2 items-center">
                                          <span className="bg-gray-700 px-2 py-0.5 rounded">
                                            {(act.start_time || act.end_time) ? `${act.start_time || ''}${act.end_time ? ' - ' + act.end_time : ''}` : 'Time N/A'}
                                          </span>
                                          {act.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {act.location}</span>}
                                        </div>
                                        {act.notes && <div className="text-xs text-gray-500 mt-2 italic">{act.notes}</div>}
                                      </div>
                                      <div className="text-xs text-gray-500 bg-gray-900/50 px-2 py-1 rounded self-start sm:self-center whitespace-nowrap">
                                        {act.cost ? 'Cost hidden' : 'Cost: N/A'}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* Accommodation Tab */}
          {activeTab === 'accommodation' && (
            <div className="space-y-4">
              {accommodation.length === 0 ? (
                <p className="text-gray-400">No accommodation details available yet</p>
              ) : (
                <div className="space-y-3">
                  {accommodation.map(hotel => (
                    <div key={`acc-${hotel.id}`} className="bg-gray-900 p-5 rounded-xl border border-gray-800">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex-1">
                          <h5 className="text-white font-bold text-lg">{hotel.hotel_name}</h5>
                          <div className="text-xs text-gray-400 mt-1 flex flex-wrap gap-2 items-center">
                            <span>{hotel.check_in ? new Date(hotel.check_in).toLocaleString() : 'Check-in N/A'}</span>
                            {hotel.check_out && <ArrowRight className="w-3 h-3 text-gray-600" />}
                            <span>{hotel.check_out && new Date(hotel.check_out).toLocaleString()}</span>
                          </div>
                          {hotel.notes && <div className="text-sm text-gray-500 mt-2 bg-gray-800/50 p-2 rounded">{hotel.notes}</div>}
                          
                          {hotel.photos && hotel.photos.length > 0 && (
                            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {hotel.photos.map((photo, idx) => (
                                <div 
                                  key={photo.id} 
                                  className="relative aspect-video rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition-opacity border border-gray-700 group"
                                  onClick={() => openLightbox(hotel.photos.map(p => `/${p.photo_path}`), idx)}
                                >
                                  <img 
                                    src={`/${photo.photo_path}`} 
                                    alt={hotel.hotel_name} 
                                    className="w-full h-full object-cover"
                                  />
                                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors pointer-events-none" />
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex flex-row sm:flex-col justify-between sm:justify-start items-center sm:items-end gap-2 sm:gap-0 border-t border-gray-800 pt-3 sm:border-0 sm:pt-0">
                          <div className="text-sm font-medium text-cuckoo-red bg-red-900/10 px-3 py-1 rounded-full">{hotel.room_type || 'Room type N/A'}</div>
                          <div className="text-xs text-gray-400 mt-1">Rooms: <span className="text-white font-bold">{hotel.rooms_count || 1}</span></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Transport Tab */}
          {activeTab === 'transport' && (
            <div className="space-y-6">
              {!transport ? (
                <div className="text-center py-12 bg-gray-900 rounded-xl border border-gray-800">
                  <p className="text-gray-400">No transport details assigned yet.</p>
                </div>
              ) : (
                <>
                  {/* Vehicle Details */}
                  <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                    <h4 className="text-cuckoo-red font-bold mb-6 uppercase flex items-center gap-2">
                      <Car className="w-5 h-5" /> Vehicle Information
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                        <div className="space-y-4">
                          <div>
                            <span className="text-gray-500 text-xs uppercase tracking-wider">Vehicle Number</span>
                            <div className="text-white font-bold text-lg">{transport.vehicle_number}</div>
                          </div>
                          <div>
                            <span className="text-gray-500 text-xs uppercase tracking-wider">Type</span>
                            <div className="text-white font-bold">{transport.vehicle_type}</div>
                          </div>
                          <div>
                            <span className="text-gray-500 text-xs uppercase tracking-wider">Capacity</span>
                            <div className="text-white font-bold">{transport.seating_capacity} Seats</div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Vehicle Photos */}
                      <div>
                        <span className="text-gray-500 text-xs uppercase tracking-wider block mb-3">Vehicle Photos</span>
                        {transport.vehicle_photos && transport.vehicle_photos.length > 0 ? (
                          <div className="grid grid-cols-2 gap-2">
                            {transport.vehicle_photos.map((photo, idx) => (
                              <div 
                                key={idx} 
                                className="aspect-video rounded-lg overflow-hidden bg-gray-800 cursor-pointer"
                                onClick={() => openLightbox(transport.vehicle_photos.map(p => p.photo_url), idx)}
                              >
                                <img 
                                  src={photo.photo_url} 
                                  alt={`Vehicle ${idx + 1}`} 
                                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                                />
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-gray-500 italic text-sm">No photos available</div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Driver Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                      <h4 className="text-cuckoo-red font-bold mb-4 uppercase flex items-center gap-2">
                        <User className="w-5 h-5" /> Driver Details
                      </h4>
                      {transport.driver_id ? (
                        <div className="space-y-3">
                          <div>
                            <span className="text-gray-500 text-xs uppercase tracking-wider">Name</span>
                            <div className="text-white font-bold text-lg">{transport.driver_name}</div>
                          </div>
                          <div>
                            <span className="text-gray-500 text-xs uppercase tracking-wider">Phone</span>
                            <div className="text-white font-bold">{transport.driver_phone}</div>
                          </div>
                        </div>
                      ) : (
                        <p className="text-gray-400 italic">No driver assigned</p>
                      )}
                    </div>

                    <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                      <h4 className="text-cuckoo-red font-bold mb-4 uppercase flex items-center gap-2">
                        <User className="w-5 h-5" /> Co-Driver / Acting Driver
                      </h4>
                      {transport.acting_driver_id ? (
                        <div className="space-y-3">
                          <div>
                            <span className="text-gray-500 text-xs uppercase tracking-wider">Name</span>
                            <div className="text-white font-bold text-lg">{transport.acting_driver_name}</div>
                          </div>
                          <div>
                            <span className="text-gray-500 text-xs uppercase tracking-wider">Phone</span>
                            <div className="text-white font-bold">{transport.acting_driver_phone}</div>
                          </div>
                        </div>
                      ) : (
                        <p className="text-gray-400 italic">No co-driver assigned</p>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Food Tab */}
          {activeTab === 'food' && (
            <div className="space-y-6">
              {foodPlans.length === 0 ? (
                <p className="text-gray-400">No meal plans available yet</p>
              ) : (
                <div className="space-y-4">
                  {foodPlans.map(plan => {
                    // Match preference records by food_plan_id to the plan.id
                    const userPref = foodPreferences.find(p => (
                      (p.food_plan_id === plan.id || p.id === plan.id) &&
                      (p.user_id ? p.user_id === user?.id : true)
                    ))
                    return (
                      <div key={plan.id} className="bg-gray-900 p-4 rounded-lg border border-gray-800">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-bold text-white">
                              Day {plan.day_number} - {plan.meal_type.charAt(0).toUpperCase() + plan.meal_type.slice(1)}
                            </h4>
                            {plan.meal_description && (
                              <p className="text-sm text-gray-400">{plan.meal_description}</p>
                            )}
                          </div>
                        </div>

                        {/* Leader View: Show Counts */}
                        {userRole === 'leader' && (
                          <div className="mb-4 p-3 bg-gray-800 rounded border border-gray-700 flex justify-around">
                            <div className="text-center">
                              <div className="text-lg font-bold text-green-400">
                                {((foodCounts[plan.day_number] || []).find(c => c.food_plan_id == plan.id)?.veg_count) || 0}
                              </div>
                              <div className="text-xs text-gray-400">Veg</div>
                            </div>
                            <div className="text-center">
                              <div className="text-lg font-bold text-red-400">
                                {((foodCounts[plan.day_number] || []).find(c => c.food_plan_id == plan.id)?.nonveg_count) || 0}
                              </div>
                              <div className="text-xs text-gray-400">Non-Veg</div>
                            </div>
                          </div>
                        )}

                        {/* Everyone (member or leader) can choose their own preference */}
                        <div className="flex gap-2">
                            <button
                              onClick={() => handleUpdateFoodPreference(plan.id, 'veg')}
                              className={`flex-1 py-2 px-3 rounded-lg font-bold transition-colors flex items-center justify-center gap-2 ${
                                (userPref?.preference || userPref?.value) === 'veg'
                                  ? 'bg-green-600 text-white'
                                  : 'bg-gray-800 text-gray-300 hover:text-white'
                              }`}
                            >
                              <Leaf className="w-4 h-4" /> Veg
                            </button>
                            <button
                              onClick={() => handleUpdateFoodPreference(plan.id, 'non-veg')}
                              className={`flex-1 py-2 px-3 rounded-lg font-bold transition-colors flex items-center justify-center gap-2 ${
                                (userPref?.preference || userPref?.value) === 'non-veg'
                                  ? 'bg-red-600 text-white'
                                  : 'bg-gray-800 text-gray-300 hover:text-white'
                              }`}
                            >
                              <UtensilsCrossed className="w-4 h-4" /> Non-Veg
                            </button>
                        </div>
                        {/* Leaders additionally see aggregated preferences for that meal */}
                        {userRole === 'leader' && (
                          <div className="text-sm text-gray-400 mt-3">
                            <span className="text-gray-500">Members' preferences:</span>
                            <div className="mt-2 flex gap-2">
                              {(() => {
                                const prefsForPlan = foodPreferences.filter(p => (p.food_plan_id === plan.id || p.id === plan.id))
                                const vegCount = prefsForPlan.filter(p => (p.preference || p.value) === 'veg').length
                                const nonVegCount = prefsForPlan.filter(p => (p.preference || p.value) === 'non-veg').length
                                return (
                                  <>
                                    <span className="px-2 py-1 bg-green-900/30 text-green-400 rounded flex items-center gap-1"><Leaf className="w-3 h-3" /> Veg: {vegCount}</span>
                                    <span className="px-2 py-1 bg-red-900/30 text-red-400 rounded flex items-center gap-1"><UtensilsCrossed className="w-3 h-3" /> Non-Veg: {nonVegCount}</span>
                                  </>
                                )
                              })()}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Leader: Members' Food Preferences Overview */}
              {userRole === 'leader' && foodPlans.length > 0 && (
                <div className="mt-8 bg-gray-900 p-6 rounded-xl border border-gray-800">
                  <h4 className="text-cuckoo-red font-bold mb-4 uppercase">Members Food Preferences Summary</h4>
                  
                  {/* Table view: Members x Meals */}
                  <div className="overflow-x-auto mb-6 pb-2 scrollbar-cuckoo">
                    <table className="w-full text-sm min-w-[600px]">
                      <thead>
                        <tr className="border-b border-gray-700">
                          <th className="text-left px-3 py-2 text-gray-400 sticky left-0 bg-gray-900 z-10">Member</th>
                          {foodPlans.map(plan => (
                            <th key={`header-${plan.id}`} className="text-center px-2 py-2 text-gray-400 text-xs min-w-[100px]">
                              <div className="font-bold text-white">Day {plan.day_number}</div>
                              <div className="text-gray-500 capitalize">{plan.meal_type}</div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {members.map(member => (
                          <tr key={`row-${member.id}`} className="border-b border-gray-800 hover:bg-gray-800/50">
                            <td className="px-3 py-2 text-white font-semibold sticky left-0 bg-gray-900 z-10 border-r border-gray-800">
                              <div className="flex items-center gap-2">
                                {member.name}
                                {member.role_in_trip === 'leader' && <Crown className="w-3 h-3 text-cuckoo-red" />}
                              </div>
                            </td>
                            {foodPlans.map(plan => {
                              const memberPref = foodPreferences.find(p => 
                                (p.food_plan_id === plan.id || p.id === plan.id) && 
                                p.user_id === member.id
                              )
                              const prefValue = memberPref?.preference || memberPref?.value || 'none'
                              const prefIcon = prefValue === 'veg' ? <Leaf className="w-4 h-4 mx-auto text-green-400" /> : prefValue === 'non-veg' ? <UtensilsCrossed className="w-4 h-4 mx-auto text-red-400" /> : <span className="text-gray-600 text-xs">-</span>
                              const bgColor = prefValue === 'veg' ? 'bg-green-900/10' : prefValue === 'non-veg' ? 'bg-red-900/10' : ''
                              return (
                                <td key={`cell-${member.id}-${plan.id}`} className={`text-center px-2 py-2 ${bgColor}`}>
                                  {prefIcon}
                                </td>
                              )
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Summary: Total counts per meal */}
                  <div className="border-t border-gray-700 pt-4">
                    <h5 className="text-white font-bold mb-3 text-sm">Meal Summary</h5>
                    <div className="space-y-2">
                      {foodPlans.map(plan => {
                        const prefsForPlan = foodPreferences.filter(p => (p.food_plan_id === plan.id || p.id === plan.id))
                        const vegCount = prefsForPlan.filter(p => (p.preference || p.value) === 'veg').length
                        const nonVegCount = prefsForPlan.filter(p => (p.preference || p.value) === 'non-veg').length
                        const totalResponses = vegCount + nonVegCount
                        return (
                          <div key={`summary-${plan.id}`} className="flex items-center justify-between bg-gray-800 p-2 rounded text-xs">
                            <span className="text-gray-300">Day {plan.day_number} - {plan.meal_type}</span>
                            <div className="flex gap-3">
                              <span className="text-green-400 flex items-center gap-1"><Leaf className="w-3 h-3" /> Veg: <span className="font-bold">{vegCount}</span></span>
                              <span className="text-red-400 flex items-center gap-1"><UtensilsCrossed className="w-3 h-3" /> Non-Veg: <span className="font-bold">{nonVegCount}</span></span>
                              <span className="text-gray-400">Total: <span className="font-bold">{totalResponses}</span></span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Payment Tab */}
          {activeTab === 'payment' && (
            <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
              <h4 className="text-cuckoo-red font-bold mb-6 uppercase">Payment Status</h4>

              {payment ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 bg-gray-800 rounded-lg">
                      <div className="text-gray-500 text-sm mb-1">Amount Due</div>
                      <div className="text-2xl font-bold text-white">₹{payment.amount_to_pay}</div>
                    </div>
                    <div className="p-4 bg-gray-800 rounded-lg">
                      <div className="text-gray-500 text-sm mb-1">Amount Paid</div>
                      <div className="text-2xl font-bold text-green-400">₹{payment.amount_paid}</div>
                    </div>
                    <div className="p-4 bg-gray-800 rounded-lg">
                      <div className="text-gray-500 text-sm mb-1">Balance</div>
                      <div className="text-2xl font-bold text-yellow-400">₹{payment.balance}</div>
                    </div>
                  </div>

                  <div>
                    <div className="text-gray-500 text-sm mb-2">Status</div>
                    <span className={`inline-flex items-center gap-1 px-4 py-2 rounded-full font-bold text-sm ${
                      payment.payment_status?.toLowerCase() === 'paid' ? 'bg-green-900/30 text-green-400' :
                      payment.payment_status?.toLowerCase() === 'partial' ? 'bg-yellow-900/30 text-yellow-400' :
                      'bg-red-900/30 text-red-400'
                    }`}>
                      {payment.payment_status?.toLowerCase() === 'paid' ? <><CheckCircle className="w-4 h-4" /> Paid</> :
                       payment.payment_status?.toLowerCase() === 'partial' ? <><AlertCircle className="w-4 h-4" /> Partial</> :
                       <><Circle className="w-4 h-4" /> Pending</>}
                    </span>
                  </div>

                  {userRole === 'leader' && (
                    <div className="mt-8">
                      {/* Trip Financial Summary for Leader */}
                      <div className="mb-8 bg-gray-800 p-4 rounded-lg border border-gray-700">
                        <h5 className="text-cuckoo-red font-bold mb-4 uppercase text-sm">Trip Financial Summary</h5>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="p-3 bg-gray-900 rounded border border-gray-800">
                            <div className="text-gray-500 text-xs uppercase mb-1">Total Trip Cost</div>
                            <div className="text-xl font-bold text-white">₹{trip.total_package_cost || 0}</div>
                          </div>
                          <div className="p-3 bg-gray-900 rounded border border-gray-800">
                            <div className="text-gray-500 text-xs uppercase mb-1">Cost Per Person</div>
                            <div className="text-xl font-bold text-purple-400">₹{trip.cost_per_person || 0}</div>
                          </div>
                          <div className="p-3 bg-gray-900 rounded border border-gray-800">
                            <div className="text-gray-500 text-xs uppercase mb-1">Total Collected</div>
                            <div className="text-xl font-bold text-green-400">
                              ₹{memberPayments
                                .filter(mp => members.map(m => m.id).includes(mp.user_id))
                                .reduce((sum, mp) => sum + (parseFloat(mp.amount_paid) || 0), 0).toFixed(2)}
                            </div>
                          </div>
                          <div className="p-3 bg-gray-900 rounded border border-gray-800">
                            <div className="text-gray-500 text-xs uppercase mb-1">Remaining to Collect</div>
                            <div className="text-xl font-bold text-yellow-400">
                              ₹{((trip.total_package_cost || 0) - memberPayments
                                .filter(mp => members.map(m => m.id).includes(mp.user_id))
                                .reduce((sum, mp) => sum + (parseFloat(mp.amount_paid) || 0), 0)).toFixed(2)}
                            </div>
                          </div>
                          <div className="p-3 bg-gray-900 rounded border border-gray-800">
                            <div className="text-gray-500 text-xs uppercase mb-1">Settled to Admin</div>
                            <div className="flex items-center justify-between">
                              <div className="text-xl font-bold text-blue-400">
                                ₹{trip.amount_received || 0}
                              </div>
                              {(trip.amount_received || 0) > 0 && (
                                <button 
                                  onClick={handleDownloadInvoice}
                                  className="text-xs bg-blue-900/30 hover:bg-blue-900/50 text-blue-300 px-2 py-1 rounded transition-colors flex items-center gap-1"
                                  title="Download Invoice"
                                >
                                  <FileText className="w-3 h-3" /> Invoice
                                </button>
                              )}
                            </div>
                          </div>
                          <div className="p-3 bg-gray-900 rounded border border-gray-800">
                            <div className="text-gray-500 text-xs uppercase mb-1">Pending to Admin</div>
                            <div className="text-xl font-bold text-red-400">
                              ₹{((trip.total_package_cost || 0) - (trip.amount_received || 0)).toFixed(2)}
                            </div>
                          </div>
                        </div>
                      </div>

                      <h5 className="text-white font-bold mb-3">Team Payments Overview</h5>
                      {memberPayments.length === 0 ? (
                        <p className="text-gray-400">No member payments found yet</p>
                      ) : (
                        <div className="space-y-2">
                          {memberPayments
                            .filter(mp => {
                              // Only include payments for users who are members of this trip
                              const memberIds = members.map(m => m.id)
                              return memberIds.includes(mp.user_id)
                            })
                            .map(mp => (
                            <div key={`mp-${mp.user_id}`} className="bg-gray-800 p-4 rounded-lg">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3 sm:mb-0">
                                <div>
                                  <div className="text-white font-semibold">{mp.user_name || mp.name || `User #${mp.user_id}`}</div>
                                  <div className="text-xs text-gray-400">Phone: {mp.user_phone || mp.phone || 'N/A'}</div>
                                </div>
                                <div className="text-sm text-gray-300 sm:text-right">
                                  Due: <span className="font-bold text-white">₹{parseFloat(mp.amount_to_pay || 0).toFixed(2)}</span>
                                </div>
                              </div>
                              
                              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 text-sm border-t border-gray-700 pt-3 sm:border-0 sm:pt-0">
                                <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto">
                                  <span className="text-green-400">Paid: ₹</span>
                                  <input 
                                    type="number"
                                    value={mp.amount_paid ?? ''}
                                    onChange={(e) => handlePaymentInputChange(mp.user_id, e.target.value)}
                                    onBlur={(e) => handleUpdatePaymentAmount(mp.user_id, e.target.value)}
                                    className="flex-1 sm:w-24 bg-gray-900 border border-gray-700 rounded px-2 py-1 text-green-400 text-sm focus:outline-none focus:border-green-500"
                                  />
                                </div>
                                
                                <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto">
                                  <span className="text-yellow-400">Balance:</span>
                                  <span className="font-bold text-white">₹{((parseFloat(mp.amount_to_pay) || 0) - (parseFloat(mp.amount_paid) || 0)).toFixed(2)}</span>
                                </div>

                                <div className="w-full sm:w-auto">
                                  <select
                                    value={mp.payment_status || 'Pending'}
                                    onChange={(e) => handleUpdatePaymentStatus(mp.user_id, e.target.value)}
                                    className={`w-full sm:w-auto px-3 py-1.5 rounded font-bold text-xs border-none focus:ring-2 focus:ring-cuckoo-red cursor-pointer outline-none ${
                                      mp.payment_status?.toLowerCase() === 'paid' ? 'bg-green-900/30 text-green-400' :
                                      mp.payment_status?.toLowerCase() === 'partial' ? 'bg-yellow-900/30 text-yellow-400' :
                                      'bg-red-900/30 text-red-400'
                                    }`}
                                  >
                                    <option value="Pending" className="bg-gray-800 text-white">Pending</option>
                                    <option value="Partial" className="bg-gray-800 text-white">Partial</option>
                                    <option value="Paid" className="bg-gray-800 text-white">Paid</option>
                                  </select>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="mt-3 p-3 bg-blue-900/10 border border-blue-800 rounded text-blue-300 text-xs">
                        Leaders can update member payment amounts and statuses.
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-gray-400">Payment information not available</p>
              )}
            </div>
          )}

          {/* Memories Tab */}
          {activeTab === 'memories' && (
            <MemoriesTab tripId={tripId} isLeader={userRole === 'leader'} />
          )}

          {/* Reviews Tab */}
          {activeTab === 'reviews' && trip.status === 'completed' && (
            <TripReviewsTab tripId={tripId} />
          )}

          {/* Summary Tab */}
          {activeTab === 'summary' && trip.status === 'completed' && (
            <TripSummary tripId={tripId} showCosts={false} />
          )}
        </div>
      </div>

      {/* Missing Info Modal */}
      <Modal
        isOpen={showMissingInfoModal}
        onClose={() => {}} // Prevent closing by clicking outside or escape if we want to force it. But usually better UX to allow close but maybe persist if critical.
        // Requirement: "until they provide it". So we should probably disable close if emergency contact is missing.
        // But for food preference, maybe just a reminder.
        // Let's allow close but it will pop up again on refresh.
        title="Action Required"
      >
        <form onSubmit={handleUpdateMissingInfo} className="space-y-4">
          <p className="text-gray-300 text-sm">
            Please provide the following information to continue.
          </p>
          
          {missingInfoData.isEmergencyInvalid && (
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Emergency Contact Number <span className="text-red-400">*</span></label>
              <input
                type="text"
                required
                value={missingInfoData.emergency_contact}
                onChange={(e) => setMissingInfoData({...missingInfoData, emergency_contact: e.target.value, emergencyError: ''})}
                className={`w-full bg-gray-800 border rounded px-3 py-2 text-white focus:outline-none ${missingInfoData.emergencyError ? 'border-red-500 focus:border-red-500' : 'border-gray-700 focus:border-cuckoo-red'}`}
                placeholder="Enter emergency contact number"
              />
              {missingInfoData.emergencyError && (
                <p className="text-red-400 text-xs mt-1">{missingInfoData.emergencyError}</p>
              )}
            </div>
          )}

          {missingInfoData.needsFoodPreference && (
            <div className="bg-yellow-900/20 border border-yellow-900/50 p-3 rounded text-yellow-200 text-sm flex items-start gap-2">
              <Utensils className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-bold">Food Preferences Pending</p>
                <p className="text-yellow-200/70 text-xs mt-1">You haven't selected your meal preferences yet. Please update them in the Food tab.</p>
              </div>
            </div>
          )}

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              className="btn-primary w-full sm:w-auto"
            >
              {missingInfoData.isEmergencyInvalid ? 'Save & Continue' : 'Go to Food Tab'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Trip Recap Modal */}
      {showRecap && (
        <TripRecap 
          trip={trip} 
          members={members} 
          places={places} 
          onClose={() => setShowRecap(false)} 
        />
      )}

      {/* Review Modal */}
      <ReviewModal 
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        tripId={tripId}
        onSuccess={() => {
          setShowReviewModal(false)
          fetchTripDetails()
        }}
      />

      {/* Image Lightbox */}
      {lightboxOpen && (
        <ImageLightbox 
          images={lightboxImages} 
          initialIndex={lightboxIndex} 
          onClose={() => setLightboxOpen(false)} 
        />
      )}

      {/* Hidden Invoice Template */}
      <div style={{ position: 'absolute', top: '-9999px', left: '-9999px' }}>
        <InvoiceTemplate 
          ref={invoiceRef} 
          trip={trip} 
          user={user} 
        />
      </div>
    </section>
  )
}
