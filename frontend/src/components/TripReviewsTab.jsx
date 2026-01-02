import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { Star, Send } from 'lucide-react'
import { formatDate } from '../utils/dateUtils'

export default function TripReviewsTab({ tripId }) {
  const { user } = useAuth()
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [newReview, setNewReview] = useState({ rating: 5, review: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetchReviews()
  }, [tripId])

  const fetchReviews = async () => {
    try {
      const res = await fetch(`/api/trips/${tripId}/reviews`)
      const data = await res.json()
      if (data.success) {
        setReviews(data.data)
      }
    } catch (err) {
      console.error('Error fetching reviews:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    setSuccess('')

    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/trips/${tripId}/reviews`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          user_id: user.id,
          rating: newReview.rating,
          review: newReview.review
        })
      })
      const data = await res.json()
      if (data.success) {
        setSuccess('Review added successfully!')
        setNewReview({ rating: 5, review: '' })
        fetchReviews() // Refresh list
      } else {
        setError(data.error || 'Failed to add review')
      }
    } catch (err) {
      setError('Error submitting review')
    } finally {
      setSubmitting(false)
    }
  }

  const hasUserReviewed = reviews.some(r => r.user_id === user.id)

  return (
    <div className="space-y-8">
      {/* Add Review Form */}
      {!hasUserReviewed ? (
        <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
          <h3 className="text-xl font-bold text-white mb-4">Rate your experience</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setNewReview({ ...newReview, rating: star })}
                    className={`text-2xl transition-colors ${star <= newReview.rating ? 'text-cuckoo-red' : 'text-gray-600 hover:text-gray-500'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Your Review</label>
              <textarea
                value={newReview.review}
                onChange={e => setNewReview({ ...newReview, review: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:border-cuckoo-red focus:outline-none"
                rows="4"
                placeholder="Share your memories and feedback..."
                required
              ></textarea>
            </div>
            
            {error && <p className="text-red-400 text-sm">{error}</p>}
            {success && <p className="text-green-400 text-sm">{success}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary flex items-center gap-2"
            >
              {submitting ? 'Submitting...' : <><Send size={16} /> Submit Review</>}
            </button>
          </form>
        </div>
      ) : (
        <div className="bg-green-900/20 border border-green-900 p-4 rounded-lg text-green-400 text-center">
          You have already submitted a review for this trip. Thank you!
        </div>
      )}

      {/* Reviews List */}
      <div>
        <h3 className="text-xl font-bold text-white mb-6">Trip Reviews ({reviews.length})</h3>
        {loading ? (
          <p className="text-gray-400">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className="text-gray-500 italic">No reviews yet. Be the first to review!</p>
        ) : (
          <div className="grid gap-4">
            {reviews.map((review, i) => (
              <div key={i} className="bg-gray-900 p-5 rounded-xl border border-gray-800">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="font-bold text-white">{review.user_name || 'Anonymous'}</div>
                    <div className="text-xs text-gray-500">{formatDate(review.created_at)}</div>
                  </div>
                  <div className="flex text-cuckoo-red">
                    {[...Array(5)].map((_, starI) => (
                      <span key={starI} className={starI < review.rating ? 'fill-current' : 'text-gray-600'}>★</span>
                    ))}
                  </div>
                </div>
                <p className="text-gray-300">{review.review}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
