import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Loader2, Shield, AlertTriangle, CheckCircle } from 'lucide-react'
import Modal from '../components/Modal'

export default function JoinTripPage() {
  const [tripCode, setTripCode] = useState('')
  const [mobileNumber, setMobileNumber] = useState('')
  const [emergencyContact, setEmergencyContact] = useState('')
  const [loading, setLoading] = useState(false)
  const [showTerms, setShowTerms] = useState(false)
  const navigate = useNavigate()
  const { user } = useAuth()
  const { success, error } = useToast()

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!tripCode.trim()) {
      error('Please enter a trip code')
      return
    }

    // Validate mobile number format (10 digits)
    const phoneRegex = /^[0-9]{10}$/
    if (!phoneRegex.test(mobileNumber.replace(/\s/g, ''))) {
      error('Please enter a valid 10-digit mobile number')
      return
    }

    if (!phoneRegex.test(emergencyContact.replace(/\s/g, ''))) {
      error('Please enter a valid 10-digit emergency contact number')
      return
    }

    if (mobileNumber.replace(/\s/g, '') === emergencyContact.replace(/\s/g, '')) {
      error('Emergency contact cannot be the same as your mobile number')
      return
    }

    // Show terms modal instead of submitting directly
    setShowTerms(true)
  }

  const handleConfirmJoin = async () => {
    setShowTerms(false)
    setLoading(true)

    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/trips/join', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          trip_code: tripCode.toUpperCase(),
          user_id: user?.id,
          mobile_number: mobileNumber,
          emergency_contact: emergencyContact
        })
      })

      const data = await response.json()

      if (data.success) {
        success(data.message || 'Successfully joined the trip!')
        setTimeout(() => {
          navigate('/my-trips')
        }, 1500)
      } else {
        error(data.error || 'Failed to join trip')
      }
    } catch (err) {
      error('Error joining trip: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/80 flex flex-col items-center justify-center z-50">
        <Loader2 className="w-16 h-16 text-cuckoo-red animate-spin mb-4" />
        <h3 className="text-xl font-bold text-white">Joining Trip...</h3>
        <p className="text-gray-400 mt-2">Please wait while we confirm your spot and send your welcome email.</p>
      </div>
    )
  }

  return (
    <section className="py-24">
      <div className="max-w-md mx-auto px-4">
        <h2 className="text-cuckoo-red font-bold tracking-widest uppercase mb-2">Join Trip</h2>
        <h3 className="text-3xl font-serif font-bold text-white mb-8">Enter Your Trip Code</h3>

        <div className="mb-6 p-4 bg-gray-900/50 border border-gray-700 rounded-lg">
          <p className="text-sm text-gray-300">
            Ask your trip admin for the trip code, then enter it below to join the trip.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-300 mb-2">Trip Code *</label>
            <input
              type="text"
              value={tripCode}
              onChange={(e) => setTripCode(e.target.value.toUpperCase())}
              placeholder="Enter 6-digit trip code"
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-cuckoo-red text-white uppercase text-center text-2xl font-bold tracking-widest"
              disabled={loading}
              maxLength={6}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-300 mb-2">Mobile Number *</label>
            <input
              type="tel"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="Your mobile number"
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-cuckoo-red text-white"
              disabled={loading}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-300 mb-2">Emergency Contact Number *</label>
            <input
              type="tel"
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              placeholder="Emergency contact number"
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-cuckoo-red text-white"
              disabled={loading}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-cuckoo-red hover:bg-red-700 text-white font-bold rounded-lg uppercase tracking-widest transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Joining Trip...' : 'Join Trip'}
          </button>
        </form>

        {/* Terms Modal */}
        <Modal
          isOpen={showTerms}
          onClose={() => setShowTerms(false)}
          title="Trip-Specific Terms & Conditions"
          width="max-w-2xl"
        >
          <div className="space-y-6 text-gray-300">
            <div className="bg-cuckoo-red/10 border border-cuckoo-red/20 p-4 rounded-lg">
              <p className="text-sm text-cuckoo-red font-semibold">
                (Applicable When Joining an Existing Trip)
              </p>
              <p className="text-sm mt-1">
                By joining this trip organized by CUCKOO HOLIDAYS™, you acknowledge and agree to the following trip-specific terms:
              </p>
            </div>

            <div className="space-y-4 text-sm">
              <section>
                <h4 className="font-bold text-white mb-1">1. Trip Participation</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li>This trip has already been created with a fixed itinerary, dates, and service structure.</li>
                  <li>By joining, you agree to participate under the existing trip plan, inclusions, and exclusions as displayed.</li>
                </ul>
              </section>

              <section>
                <h4 className="font-bold text-white mb-1">2. Pricing and Payments</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Trip cost is calculated based on the current group size and confirmed arrangements.</li>
                  <li>An advance payment is required to confirm your participation.</li>
                  <li>The advance amount is non-refundable in case of participant-initiated cancellation.</li>
                </ul>
              </section>

              <section>
                <h4 className="font-bold text-white mb-1">3. Cancellations</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li>If you cancel your participation after joining, the advance amount will not be refunded.</li>
                  <li>No refund will be provided for no-shows, partial participation, or unused services.</li>
                  <li>If CUCKOO HOLIDAYS™ cancels the entire trip, a full refund of the amount paid will be issued.</li>
                </ul>
              </section>

              <section>
                <h4 className="font-bold text-white mb-1">4. Accommodation and Transport</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Accommodation is provided on a sharing basis unless otherwise specified.</li>
                  <li>Transportation is arranged strictly according to the vehicle capacity assigned for this trip.</li>
                  <li>Any damage to hotel, camp, or vehicle property will be charged to the responsible participant.</li>
                </ul>
              </section>

              <section>
                <h4 className="font-bold text-white mb-1">5. Activities and Schedule</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Activities included in the trip are subject to weather conditions, safety guidelines, and local permissions.</li>
                  <li>The trip schedule, routes, or activity sequence may be adjusted for safety or operational reasons.</li>
                </ul>
              </section>

              <section>
                <h4 className="font-bold text-white mb-1">6. Participant Responsibility</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li>You are responsible for providing accurate personal and travel details.</li>
                  <li>You must follow instructions provided by trip coordinators, guides, or local authorities.</li>
                  <li>CUCKOO HOLIDAYS™ is not responsible for personal belongings lost during the trip.</li>
                </ul>
              </section>

              <section>
                <h4 className="font-bold text-white mb-1">7. Health and Safety</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Participation in activities is at your own risk.</li>
                  <li>You confirm that you are physically fit to participate in the trip activities.</li>
                </ul>
              </section>

              <section className="bg-gray-900 p-4 rounded-lg border border-gray-700">
                <h4 className="font-bold text-white mb-2 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-cuckoo-red" />
                  8. Acceptance of Terms
                </h4>
                <p className="mb-2">By clicking “Accept & Join”, you confirm that:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>You have reviewed the trip details</li>
                  <li>You understand and accept these Trip-Specific Terms & Conditions</li>
                  <li>You agree to abide by all safety and conduct guidelines during the trip</li>
                </ul>
              </section>
            </div>

            <div className="flex gap-4 pt-4 border-t border-gray-700">
              <button
                type="button"
                onClick={() => setShowTerms(false)}
                className="flex-1 py-3 px-4 bg-gray-800 hover:bg-gray-700 text-white font-bold rounded-lg transition-colors border border-gray-600"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={handleConfirmJoin}
                className="flex-1 py-3 px-4 bg-cuckoo-red hover:bg-red-700 text-white font-bold rounded-lg transition-colors shadow-lg shadow-cuckoo-red/20"
              >
                Accept & Join
              </button>
            </div>
          </div>
        </Modal>

        <div className="mt-8 p-4 bg-gray-900 border border-gray-700 rounded-lg text-sm text-gray-400">
          <p className="mb-2">
            <strong className="text-gray-300">Don't have a trip code?</strong>
          </p>
          <p>
            Contact your trip administrator to get the unique trip code. Once you join, you'll be able to:
          </p>
          <ul className="mt-2 ml-4 space-y-1 list-disc">
            <li>View trip details and itinerary</li>
            <li>Update your food preferences</li>
            <li>Track your payment status</li>
            <li>See other trip members</li>
          </ul>
        </div>
      </div>
    </section>
  )
}
