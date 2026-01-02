import React, { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import { Star, Trash2, Plus, User, Calendar, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import { useConfirm } from '../context/ConfirmContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/dateUtils';

export default function AdminReviews() {
  const { confirm } = useConfirm();
  const { logout } = useAuth();
  const { success } = useToast();
  const [reviews, setReviews] = useState([]);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    trip_id: '',
    rating: 5,
    review: '',
    user_id: '' // Optional, for manual entry we might not have a user ID or we might want to select one
  });

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  useEffect(() => {
    fetchReviews();
    fetchTrips();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) { logout(); return; }

      const response = await fetch('/api/reviews', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.status === 401) { logout(); return; }
      
      const data = await response.json();
      if (data.success) {
        setReviews(data.data);
      } else {
        setError(data.error || 'Failed to fetch reviews');
      }
    } catch (err) {
      setError('Error fetching reviews: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchTrips = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/trips', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setTrips(data.data);
      }
    } catch (err) {
      console.error('Error fetching trips:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        setFormData({ trip_id: '', rating: 5, review: '', user_id: '' });
        setShowForm(false);
        success('Review added successfully');
        fetchReviews();
      } else {
        setError(data.error || 'Failed to create review');
      }
    } catch (err) {
      setError('Error creating review: ' + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!await confirm('Are you sure you want to delete this review?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/reviews/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (data.success) {
        success('Review deleted successfully');
        fetchReviews();
      } else {
        setError(data.error || 'Failed to delete review');
      }
    } catch (err) {
      setError('Error deleting review: ' + err.message);
    }
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, i) => (
      <Star 
        key={i} 
        size={16} 
        className={`${i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`} 
      />
    ));
  };

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentReviews = reviews.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(reviews.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  if (loading && reviews.length === 0) return (
    <section className="py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 text-center text-gray-400">Loading reviews...</div>
    </section>
  );

  return (
    <section className="py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">Reviews Management</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto"
          >
            <Plus size={20} /> Add Review
          </button>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-300">
            {error}
          </div>
        )}

        <Modal isOpen={showForm} title="Add New Review" onClose={() => setShowForm(false)} width="max-w-md">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Trip</label>
                <select
                  value={formData.trip_id}
                  onChange={(e) => setFormData({ ...formData, trip_id: e.target.value })}
                  className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                  required
                >
                  <option value="">Select a Trip</option>
                  {trips.map(trip => (
                    <option key={trip.id} value={trip.id}>{trip.trip_name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Rating</label>
                <div className="flex gap-2 items-center h-10">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFormData({ ...formData, rating: star })}
                      className="focus:outline-none"
                    >
                      <Star 
                        size={24} 
                        className={`${star <= formData.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`} 
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Review Comment</label>
              <textarea
                value={formData.review}
                onChange={(e) => setFormData({ ...formData, review: e.target.value })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                rows="4"
                placeholder="Enter review details..."
                required
              />
            </div>
            <div className="flex gap-3 mt-2">
              <button
                type="submit"
                className="px-6 py-2 bg-cuckoo-red hover:bg-red-700 text-white rounded-lg transition font-medium"
              >
                Save Review
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentReviews.map((review) => (
            <div key={review.id} className="bg-gray-900 border border-gray-800 rounded-xl p-6 relative group hover:border-gray-700 transition-all">
              <button
                onClick={() => handleDelete(review.id)}
                className="absolute top-4 right-4 text-gray-500 hover:text-red-400 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity p-2"
              >
                <Trash2 size={18} />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-300 border border-gray-700">
                  <User size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{review.user_name || 'Anonymous'}</h3>
                  <div className="text-xs text-gray-400">{formatDate(review.created_at)}</div>
                </div>
              </div>

              <div className="flex gap-1 mb-3">
                {renderStars(review.rating)}
              </div>

              <p className="text-gray-300 text-sm mb-4 line-clamp-4 italic">
                "{review.review}"
              </p>

              <div className="pt-4 border-t border-gray-800 flex items-center gap-2 text-xs text-gray-400">
                <MapPin size={14} className="text-cuckoo-red" />
                <span className="truncate font-medium">{review.trip_name || 'Unknown Trip'}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination Controls */}
        {reviews.length > itemsPerPage && (
          <div className="flex justify-center items-center gap-4 mt-12">
            <button
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
              className={`p-2 rounded-lg border ${
                currentPage === 1 
                  ? 'border-gray-700 text-gray-600 cursor-not-allowed' 
                  : 'border-gray-600 text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <ChevronLeft size={20} />
            </button>
            
            <span className="text-gray-400">
              Page <span className="text-white font-medium">{currentPage}</span> of <span className="text-white font-medium">{totalPages}</span>
            </span>

            <button
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`p-2 rounded-lg border ${
                currentPage === totalPages 
                  ? 'border-gray-700 text-gray-600 cursor-not-allowed' 
                  : 'border-gray-600 text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <ChevronRight size={20} />
            </button>
          </div>
        )}

        {reviews.length === 0 && !loading && (
          <div className="text-center py-12 text-gray-500">
            No reviews found. Add one to get started!
          </div>
        )}
      </div>
    </section>
  );
}
