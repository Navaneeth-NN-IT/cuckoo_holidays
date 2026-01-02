import React, { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import { Link } from 'react-router-dom';
import { Plus, Edit2, Trash2, Users, Calendar, Eye } from 'lucide-react';
import { useConfirm } from '../context/ConfirmContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/dateUtils';

export default function AdminTrips() {
  const { confirm } = useConfirm();
  const { logout } = useAuth();
  const { success, error: showError } = useToast();
  const [trips, setTrips] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [formData, setFormData] = useState({
    trip_name: '',
    package_id: '',
    start_date: '',
    end_date: '',
    boarding_time: '',
    group_size: 0,
    max_participants: '',
    pickup_point: '',
    drop_point: '',
    emergency_contact: '',
    notes: '',
    total_package_cost: '',
    amount_received: ''
  });
  const [createCustomPackage, setCreateCustomPackage] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(9);
  const [customPackageData, setCustomPackageData] = useState({
    title: '',
    destination: '',
    type: 'custom',
    price_per_head: '',
    highlights: [''],
    inclusions: [''],
    exclusions: ['']
  });

  useEffect(() => {
    fetchTrips();
    fetchPackages();
  }, []);

  const fetchTrips = async () => {
    try {
      setLoading(true);
      
      const token = localStorage.getItem('token');
      if (!token) {
        logout();
        return;
      }

      const response = await fetch('/api/trips', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.status === 401) {
        logout();
        return;
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        setTrips(data.data);
        setError('');
      } else {
        setError(data.error || 'Failed to fetch trips');
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError('Error fetching trips: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchPackages = async () => {
    try {
      const response = await fetch('/api/packages');
      const data = await response.json();
      if (data && Array.isArray(data)) {
        setPackages(data);
      }
    } catch (err) {
      console.error('Error fetching packages:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validate dates
    if (new Date(formData.end_date) <= new Date(formData.start_date)) {
      setError('End date must be after start date');
      return;
    }

    try {
      let packageId = formData.package_id;
      
      // Create custom package if needed
      if (createCustomPackage && !editingId) {
        const token = localStorage.getItem('token');
        const packageResponse = await fetch('/api/packages', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            ...customPackageData,
            duration: `${Math.ceil((new Date(formData.end_date) - new Date(formData.start_date)) / (1000 * 60 * 60 * 24) + 1)} Days ${Math.ceil((new Date(formData.end_date) - new Date(formData.start_date)) / (1000 * 60 * 60 * 24))} Nights`,
            status: 'active'
          })
        });
        
        const packageData = await packageResponse.json();
        if (packageData.id) {
          packageId = packageData.id;
        }
      }

      const method = editingId ? 'PUT' : 'POST';
      const url = editingId ? `/api/trips/${editingId}` : '/api/trips';
      const token = localStorage.getItem('token');

      const response = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ...formData, package_id: packageId })
      });

      const data = await response.json();

      if (data.success) {
        setFormData({
          trip_name: '',
          package_id: '',
          start_date: '',
          end_date: '',
          boarding_time: '',
          group_size: 0,
          max_participants: '',
          pickup_point: '',
          drop_point: '',
          emergency_contact: '',
          notes: '',
          total_package_cost: '',
          amount_received: ''
        });
        setCustomPackageData({
          title: '',
          destination: '',
          type: 'custom',
          price_per_head: '',
          highlights: [''],
          inclusions: [''],
          exclusions: ['']
        });
        setCreateCustomPackage(false);
        setEditingId(null);
        setShowForm(false);
        await fetchTrips();
        success(`Trip ${editingId ? 'updated' : 'created'} successfully`);
      } else {
        setError(data.error || 'Failed to save trip');
        showError(data.error || 'Failed to save trip');
      }
    } catch (err) {
      setError('Error saving trip: ' + err.message);
      showError('Error saving trip: ' + err.message);
    }
  };

  const handleEdit = (trip) => {
    setFormData({
      trip_name: trip.trip_name,
      package_id: trip.package_id || '',
      start_date: trip.start_date,
      end_date: trip.end_date,
      boarding_time: trip.boarding_time || '',
      group_size: trip.group_size,
      max_participants: trip.max_participants || '',
      pickup_point: trip.pickup_point || '',
      drop_point: trip.drop_point || '',
      emergency_contact: trip.emergency_contact || '',
      notes: trip.notes || '',
      total_package_cost: trip.total_package_cost || '',
      amount_received: trip.amount_received || ''
    });
    setEditingId(trip.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!await confirm('Are you sure you want to delete this trip?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (data.success) {
        await fetchTrips();
        success('Trip deleted successfully');
      } else {
        setError(data.error || 'Failed to delete trip');
        showError(data.error || 'Failed to delete trip');
      }
    } catch (err) {
      setError('Error deleting trip: ' + err.message);
      showError('Error deleting trip: ' + err.message);
    }
  };

  const handleCancel = () => {
    setFormData({
      trip_name: '',
      package_id: '',
      start_date: '',
      end_date: '',
      boarding_time: '',
      group_size: 0,
      max_participants: '',
      pickup_point: '',
      drop_point: '',
      emergency_contact: '',
      notes: '',
      total_package_cost: '',
      amount_received: ''
    });
    setEditingId(null);
    setShowForm(false);
    setCreateCustomPackage(false);
    setError('');
  };

  const filteredTrips = trips.filter(trip => {
    const matchesFilter = filter === 'all' || trip.status === filter;
    const matchesSearch = 
      (trip.trip_name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (trip.trip_code?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (trip.package_name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (trip.destination?.toLowerCase() || '').includes(searchQuery.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredTrips.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredTrips.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  if (loading) return (
    <section className="py-6">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center">Loading trips...</div>
      </div>
    </section>
  );

  return (
    <section className="py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-2 sm:px-4">
        <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">Trip Management</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-primary w-full md:w-auto"
          >
            + Create Trip
          </button>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-300">
            {error}
          </div>
        )}

        <div className="mb-6 flex flex-col gap-4">
          {/* Search - Mobile first */}
          <div className="w-full">
            <input
              type="text"
              placeholder="Search trips..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full bg-gray-800 text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-cuckoo-red outline-none"
            />
          </div>
          
          {/* Filter buttons - Horizontal scroll on mobile */}
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-2 px-2 scrollbar-hide">
            <button 
              onClick={() => { setFilter('all'); setCurrentPage(1); }} 
              className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap flex-shrink-0 ${filter === 'all' ? 'bg-cuckoo-red text-white' : 'bg-gray-800 text-gray-300'}`}
            >
              All ({trips.length})
            </button>
            <button 
              onClick={() => { setFilter('scheduled'); setCurrentPage(1); }} 
              className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap flex-shrink-0 ${filter === 'scheduled' ? 'bg-cuckoo-red text-white' : 'bg-gray-800 text-gray-300'}`}
            >
              Scheduled ({trips.filter(t => t.status === 'scheduled').length})
            </button>
            <button 
              onClick={() => { setFilter('ongoing'); setCurrentPage(1); }} 
              className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap flex-shrink-0 ${filter === 'ongoing' ? 'bg-cuckoo-red text-white' : 'bg-gray-800 text-gray-300'}`}
            >
              Ongoing ({trips.filter(t => t.status === 'ongoing').length})
            </button>
            <button 
              onClick={() => { setFilter('completed'); setCurrentPage(1); }} 
              className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap flex-shrink-0 ${filter === 'completed' ? 'bg-cuckoo-red text-white' : 'bg-gray-800 text-gray-300'}`}
            >
              Completed ({trips.filter(t => t.status === 'completed').length})
            </button>
          </div>
        </div>

        <Modal isOpen={showForm} title={editingId ? 'Edit Trip' : 'Create New Trip'} onClose={handleCancel} width="max-w-3xl">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-300 mb-1">Trip Name</label>
              <input
                type="text"
                placeholder="Trip Name"
                value={formData.trip_name}
                onChange={(e) => setFormData({ ...formData, trip_name: e.target.value })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                required
              />
            </div>
            
            <div className="space-y-2 sm:col-span-2">
              <label className="block text-sm font-medium text-gray-300 mb-1">Package</label>
              <select
                value={formData.package_id}
                onChange={(e) => {
                  setFormData({ ...formData, package_id: e.target.value });
                  setCreateCustomPackage(false);
                }}
                className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                disabled={createCustomPackage}
              >
                <option value="">Select Existing Package</option>
                {packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.title} - {pkg.destination}
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-gray-300">
                <input
                  type="checkbox"
                  checked={createCustomPackage}
                  onChange={(e) => {
                    setCreateCustomPackage(e.target.checked);
                    if (e.target.checked) {
                      setFormData({ ...formData, package_id: '' });
                    }
                  }}
                  className="rounded"
                />
                Create Custom Package for this Trip
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Start Date</label>
              <input
                type="date"
                placeholder="YYYY-MM-DD (Start Date)"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Boarding Time</label>
              <input
                type="time"
                placeholder="HH:MM"
                value={formData.boarding_time}
                onChange={(e) => setFormData({ ...formData, boarding_time: e.target.value })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">End Date</label>
              <input
                type="date"
                placeholder="YYYY-MM-DD (End Date)"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                required
              />
            </div>

            {editingId && (
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-300 mb-1">Current Group Count</label>
                <div className="bg-gray-700 text-gray-300 px-4 py-2 rounded-lg border border-gray-600">
                  {formData.group_size} Members
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-300 mb-1">Max Participants (0 for unlimited)</label>
              <input
                type="number"
                placeholder="Max Participants"
                value={formData.max_participants}
                onChange={(e) => setFormData({ ...formData, max_participants: e.target.value })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Emergency Contact</label>
              <input
                type="text"
                placeholder="Emergency Contact"
                value={formData.emergency_contact}
                onChange={(e) => setFormData({ ...formData, emergency_contact: e.target.value })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Pickup Point</label>
              <input
                type="text"
                placeholder="Pickup Point"
                value={formData.pickup_point}
                onChange={(e) => setFormData({ ...formData, pickup_point: e.target.value })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Drop Point</label>
              <input
                type="text"
                placeholder="Drop Point"
                value={formData.drop_point}
                onChange={(e) => setFormData({ ...formData, drop_point: e.target.value })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Total Package Cost (₹)</label>
              <input
                type="number"
                placeholder="Total Package Cost (₹)"
                value={formData.total_package_cost}
                onChange={(e) => setFormData({ ...formData, total_package_cost: e.target.value })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                min="0"
                step="0.01"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Amount Received (₹)</label>
              <input
                type="number"
                placeholder="Amount Received (₹)"
                value={formData.amount_received}
                onChange={(e) => setFormData({ ...formData, amount_received: e.target.value })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                min="0"
                step="0.01"
              />
            </div>

            {createCustomPackage && (
              <>
                <div className="sm:col-span-2 border-t border-gray-700 pt-4 mt-2">
                  <h4 className="text-lg font-semibold text-white mb-4">Custom Package Details</h4>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Package Title</label>
                  <input
                    type="text"
                    placeholder="Package Title"
                    value={customPackageData.title}
                    onChange={(e) => setCustomPackageData({ ...customPackageData, title: e.target.value })}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                    required={createCustomPackage}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Destination</label>
                  <input
                    type="text"
                    placeholder="Destination"
                    value={customPackageData.destination}
                    onChange={(e) => setCustomPackageData({ ...customPackageData, destination: e.target.value })}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                    required={createCustomPackage}
                  />
                </div>
              </>
            )}
            
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-300 mb-1">Notes</label>
              <textarea
                placeholder="Notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none h-24"
              />
            </div>
            <div className="sm:col-span-2 flex gap-3 mt-2">
              <button
                type="submit"
                className="flex-1 bg-cuckoo-red hover:bg-red-700 text-white px-4 py-2 rounded-lg transition font-medium"
              >
                {editingId ? 'Update Trip' : 'Create Trip'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {currentItems.map((trip) => (
            <div key={trip.id} className="bg-gray-900 rounded-xl overflow-hidden border border-gray-800 hover:border-gray-700 transition-all p-4 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-lg text-white">{trip.trip_name}</h3>
                  <div className="text-xs text-gray-400 mt-1">Code: {trip.trip_code || 'Generating...'}</div>
                </div>
                <span
                  className={`px-2 py-1 rounded text-xs font-medium border ${
                    trip.status === 'scheduled' ? 'bg-blue-900/30 text-blue-400 border-blue-800' :
                    trip.status === 'ongoing' ? 'bg-yellow-900/30 text-yellow-400 border-yellow-800' :
                    trip.status === 'completed' ? 'bg-green-900/30 text-green-400 border-green-800' :
                    trip.status === 'cancelled' ? 'bg-red-900/30 text-red-400 border-red-800' :
                    'bg-gray-800 text-gray-400 border-gray-700'
                  }`}
                >
                  {trip.status.charAt(0).toUpperCase() + trip.status.slice(1)}
                </span>
              </div>

              <div className="space-y-3 text-sm flex-grow">
                <div className="flex justify-between items-center p-2 bg-gray-800/50 rounded-lg">
                  <span className="text-gray-400">Package</span>
                  <div className="text-right">
                    {trip.package_name ? (
                      <>
                        <div className="text-gray-200 font-medium">{trip.package_name}</div>
                        <div className="text-xs text-gray-500">{trip.destination}</div>
                      </>
                    ) : (
                      <span className="text-gray-500 italic">Custom Trip</span>
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2 bg-gray-800/50 rounded-lg">
                    <div className="text-xs text-gray-400 mb-1">Dates</div>
                    <div className="flex items-center gap-1 text-gray-200">
                      <Calendar size={14} />
                      <span>{formatDate(trip.start_date)}</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {trip.total_days}D/{trip.total_nights}N
                    </div>
                  </div>
                  
                  <div className="p-2 bg-gray-800/50 rounded-lg">
                    <div className="text-xs text-gray-400 mb-1">Participants</div>
                    <div className="flex items-center gap-1">
                      <Users size={14} className="text-cuckoo-red" />
                      <span className="text-gray-200 font-medium">
                        {trip.participant_count || 0}
                        {trip.max_participants > 0 && <span className="text-gray-500 text-xs"> / {trip.max_participants}</span>}
                      </span>
                    </div>
                    {trip.total_package_cost && (
                      <div className="flex flex-col items-end mt-1">
                        <div className="text-xs text-gray-400">
                          ₹{Number(trip.total_package_cost).toLocaleString()} Total
                        </div>
                        <div className="text-[10px] text-gray-500">
                          (₹{Math.round(trip.total_package_cost / (trip.max_participants > 0 ? trip.max_participants : 1)).toLocaleString()}/p)
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {trip.emergency_contact && (
                   <div className="flex justify-between text-xs text-gray-500 px-1">
                     <span>Emergency Contact:</span>
                     <span>{trip.emergency_contact}</span>
                   </div>
                )}
              </div>

              <div className="flex gap-2 pt-4 border-t border-gray-800 mt-4">
                <Link
                  to={`/admin/trips/${trip.id}`}
                  className="flex-1 py-2 bg-green-900/20 text-green-400 rounded-lg hover:bg-green-900/40 text-sm text-center transition-colors flex items-center justify-center gap-2"
                >
                  <Eye size={14} /> {trip.status === 'completed' ? 'Summary' : 'Manage'}
                </Link>
                <button
                  onClick={() => handleEdit(trip)}
                  className="p-2 bg-blue-900/20 text-blue-400 rounded-lg hover:bg-blue-900/40 transition-colors"
                  title="Edit"
                >
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={() => handleDelete(trip.id)}
                  className="p-2 bg-red-900/20 text-red-400 rounded-lg hover:bg-red-900/40 transition-colors"
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredTrips.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            No trips found. {filter !== 'all' && 'Try changing the filter.'}
          </div>
        )}

        {/* Pagination */}
        {filteredTrips.length > itemsPerPage && (
          <div className="flex justify-center items-center mt-6 gap-1 flex-wrap">
            <button
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
              className={`px-2 sm:px-3 py-1 rounded-lg text-sm ${currentPage === 1 ? 'bg-gray-800 text-gray-500 cursor-not-allowed' : 'bg-gray-800 text-white hover:bg-gray-700'}`}
            >
              Prev
            </button>
            {totalPages <= 5 ? (
              [...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => paginate(i + 1)}
                  className={`w-8 h-8 rounded-lg text-sm ${currentPage === i + 1 ? 'bg-cuckoo-red text-white' : 'bg-gray-800 text-white hover:bg-gray-700'}`}
                >
                  {i + 1}
                </button>
              ))
            ) : (
              <span className="px-2 text-gray-400 text-sm">{currentPage} / {totalPages}</span>
            )}
            <button
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`px-2 sm:px-3 py-1 rounded-lg text-sm ${currentPage === totalPages ? 'bg-gray-800 text-gray-500 cursor-not-allowed' : 'bg-gray-800 text-white hover:bg-gray-700'}`}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
}