import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Modal from '../components/Modal';
import { Plus, Edit2, Trash2, History, Clock, CheckCircle } from 'lucide-react';
import { useConfirm } from '../context/ConfirmContext';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/dateUtils';

export default function AdminActingDrivers() {
  const { confirm } = useConfirm();
  const { success, error: showError } = useToast();
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // History Modal State
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [selectedDriverHistory, setSelectedDriverHistory] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [selectedDriverName, setSelectedDriverName] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    license_number: '',
    license_expiry: '',
    address: '',
    emergency_contact: '',
    notes: ''
  });

  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('/api/acting-drivers', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (data.success) {
        setDrivers(data.data);
      } else {
        setError(data.error || 'Failed to fetch acting drivers');
      }
    } catch (err) {
      setError('Error fetching acting drivers: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchDriverHistory = async (driver) => {
    setHistoryModalOpen(true);
    setSelectedDriverName(driver.name);
    setHistoryLoading(true);
    setSelectedDriverHistory(null);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/acting-drivers/${driver.id}/trips`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const json = await res.json();
      if (json.success) {
        setSelectedDriverHistory(json.data);
      }
    } catch (err) {
      console.error('Error fetching history:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validate phone
    if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
      setError('Phone number must be 10 digits');
      return;
    }

    try {
      const method = editingId ? 'PUT' : 'POST';
      const url = editingId ? `/api/acting-drivers/${editingId}` : '/api/acting-drivers';
      const token = localStorage.getItem('token');

      const response = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        setFormData({
          name: '',
          phone: '',
          license_number: '',
          license_expiry: '',
          address: '',
          emergency_contact: '',
          notes: ''
        });
        setEditingId(null);
        setShowForm(false);
        await fetchDrivers();
        success(`Acting driver ${editingId ? 'updated' : 'added'} successfully`);
      } else {
        setError(data.error || 'Failed to save acting driver');
        showError(data.error || 'Failed to save acting driver');
      }
    } catch (err) {
      setError('Error saving acting driver: ' + err.message);
      showError('Error saving acting driver: ' + err.message);
    }
  };

  const handleEdit = (driver) => {
    setFormData({
      name: driver.name,
      phone: driver.phone,
      license_number: driver.license_number || '',
      license_expiry: driver.license_expiry || '',
      address: driver.address || '',
      emergency_contact: driver.emergency_contact || '',
      notes: driver.notes || ''
    });
    setEditingId(driver.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!await confirm('Are you sure you want to delete this acting driver?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/acting-drivers/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (data.success) {
        await fetchDrivers();
        success('Acting driver deleted successfully');
      } else {
        setError(data.error || 'Failed to delete acting driver');
        showError(data.error || 'Failed to delete acting driver');
      }
    } catch (err) {
      setError('Error deleting acting driver: ' + err.message);
      showError('Error deleting acting driver: ' + err.message);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      phone: '',
      license_number: '',
      license_expiry: '',
      address: '',
      emergency_contact: '',
      notes: ''
    });
    setEditingId(null);
    setShowForm(false);
    setError('');
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">Acting Drivers</h1>
          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="flex items-center justify-center gap-2 bg-cuckoo-red hover:bg-red-700 text-white px-4 py-2 rounded-lg transition w-full sm:w-auto"
          >
            <Plus className="h-5 w-5" />
            Add Acting Driver
          </button>
        </div>

        {error && (
          <div className="bg-red-900/30 border border-red-800 text-red-300 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {/* Form */}
        {showForm && (
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">
              {editingId ? 'Edit Acting Driver' : 'Add New Acting Driver'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                    placeholder="10-digit number"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    License Number
                  </label>
                  <input
                    type="text"
                    value={formData.license_number}
                    onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    License Expiry
                  </label>
                  <input
                    type="date"
                    value={formData.license_expiry}
                    onChange={(e) => setFormData({ ...formData, license_expiry: e.target.value })}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Emergency Contact
                  </label>
                  <input
                    type="tel"
                    value={formData.emergency_contact}
                    onChange={(e) => setFormData({ ...formData, emergency_contact: e.target.value })}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                    placeholder="10-digit number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Address
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                  rows="3"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="bg-cuckoo-red hover:bg-red-700 text-white px-6 py-2 rounded-lg transition"
                >
                  {editingId ? 'Update' : 'Add'} Acting Driver
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Drivers List */}
        {loading ? (
          <div className="text-center py-8">Loading acting drivers...</div>
        ) : drivers.length === 0 ? (
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 text-center">
            <p className="text-gray-400">No acting drivers found. Add your first acting driver to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {drivers.map((driver) => (
              <div
                key={driver.id}
                className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition flex flex-col"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white">{driver.name}</h3>
                    <p className="text-sm text-gray-400 mt-1">{driver.phone}</p>
                  </div>
                  <div className="bg-gray-800 p-2 rounded-lg">
                    <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">License</div>
                    <div className="font-mono text-sm text-white">{driver.license_number || 'N/A'}</div>
                  </div>
                </div>

                <div className="space-y-3 text-sm flex-grow">
                  {driver.license_expiry && (
                    <div className="flex justify-between items-center p-2 bg-gray-800/50 rounded-lg">
                      <span className="text-gray-400">Expiry</span>
                      <span className={`${
                        new Date(driver.license_expiry) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                          ? 'text-red-400 font-medium'
                          : 'text-green-400'
                      }`}>
                        {formatDate(driver.license_expiry)}
                      </span>
                    </div>
                  )}
                  
                  {driver.emergency_contact && (
                    <div className="flex justify-between items-center p-2 bg-gray-800/50 rounded-lg">
                      <span className="text-gray-400">Emergency</span>
                      <span className="text-gray-300">{driver.emergency_contact}</span>
                    </div>
                  )}
                  
                  {driver.address && (
                    <div className="p-2 bg-gray-800/50 rounded-lg">
                      <span className="text-gray-400 block mb-1 text-xs">Address</span>
                      <span className="text-gray-300 block truncate" title={driver.address}>{driver.address}</span>
                    </div>
                  )}
                  
                  {driver.notes && (
                    <p className="text-gray-400 italic text-xs mt-2 line-clamp-2">{driver.notes}</p>
                  )}
                </div>

                <div className="flex gap-2 pt-4 border-t border-gray-800 mt-4">
                  <button
                    onClick={() => fetchDriverHistory(driver)}
                    className="flex-1 px-3 py-2 bg-purple-900/20 hover:bg-purple-900/40 text-purple-400 rounded text-sm transition-colors flex items-center justify-center gap-2"
                  >
                    <History className="h-4 w-4" /> History
                  </button>
                  <button
                    onClick={() => handleEdit(driver)}
                    className="flex-1 px-3 py-2 bg-blue-900/20 hover:bg-blue-900/40 text-blue-400 rounded text-sm transition-colors flex items-center justify-center gap-2"
                  >
                    <Edit2 className="h-4 w-4" /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(driver.id)}
                    className="flex-1 px-3 py-2 bg-red-900/20 hover:bg-red-900/40 text-red-400 rounded text-sm transition-colors flex items-center justify-center gap-2"
                  >
                    <Trash2 className="h-4 w-4" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* History Modal */}
        <Modal 
          isOpen={historyModalOpen} 
          onClose={() => setHistoryModalOpen(false)}
          title={`Trip History - ${selectedDriverName}`}
        >
          {historyLoading ? (
            <div className="text-center py-8 text-gray-400">Loading history...</div>
          ) : selectedDriverHistory ? (
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs bg-green-900/30 text-green-400 px-2 py-1 rounded flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  {selectedDriverHistory.completed_count} Completed Trips
                </span>
              </div>

              {/* Upcoming Trips */}
              <div>
                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Clock className="w-4 h-4" /> Upcoming & Ongoing
                </h4>
                {selectedDriverHistory.upcoming_trips?.length > 0 ? (
                  <div className="space-y-2">
                    {selectedDriverHistory.upcoming_trips.map(trip => (
                      <Link 
                        to={`/admin/trips/${trip.id}`}
                        key={trip.id} 
                        className="block bg-gray-900 p-3 rounded border border-gray-700 hover:border-cuckoo-red transition-colors"
                      >
                        <div className="flex justify-between">
                          <span className="text-white font-medium">{trip.trip_name}</span>
                          <span className="text-xs bg-blue-900/30 text-blue-400 px-2 py-0.5 rounded">{trip.status}</span>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {formatDate(trip.start_date)} - {formatDate(trip.end_date)}
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm italic">No upcoming trips scheduled.</p>
                )}
              </div>

              {/* Completed Trips */}
              <div>
                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" /> Completed History
                </h4>
                {selectedDriverHistory.completed_trips?.length > 0 ? (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                    {selectedDriverHistory.completed_trips.map(trip => (
                      <Link 
                        to={`/admin/trips/${trip.id}`}
                        key={trip.id} 
                        className="block bg-gray-900 p-3 rounded border border-gray-700 opacity-75 hover:opacity-100 hover:border-cuckoo-red transition-all"
                      >
                        <div className="flex justify-between">
                          <span className="text-gray-300 font-medium">{trip.trip_name}</span>
                          <span className="text-xs text-green-500">{formatDate(trip.end_date)}</span>
                        </div>
                        <div className="flex justify-between mt-1">
                          <div className="text-xs text-gray-500">
                            {trip.package_name}
                          </div>
                          {trip.acting_driver_allowance && (
                            <div className="text-xs text-cuckoo-red font-medium">
                              ₹{Number(trip.acting_driver_allowance).toLocaleString()}
                            </div>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm italic">No completed trips yet.</p>
                )}
              </div>
            </div>
          ) : null}
        </Modal>
      </div>
    </div>
  );
}
