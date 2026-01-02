import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Modal from '../components/Modal';
import { Plus, Edit2, Trash2, History, Clock, CheckCircle, MapPin } from 'lucide-react';
import { useConfirm } from '../context/ConfirmContext';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/dateUtils';

export default function AdminDrivers() {
  const { confirm } = useConfirm();
  const { success, error: showError } = useToast();
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState('all');
  
  // History Modal State
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [selectedDriverHistory, setSelectedDriverHistory] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [selectedDriverName, setSelectedDriverName] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    license_number: '',
    license_expiry: ''
  });

  // Fetch drivers
  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('/api/drivers', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (data.success) {
        setDrivers(data.data);
      } else {
        setError(data.error || 'Failed to fetch drivers');
      }
    } catch (err) {
      setError('Error fetching drivers: ' + err.message);
    } finally {
      setLoading(false);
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
      const url = editingId ? `/api/drivers/${editingId}` : '/api/drivers';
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
          license_expiry: ''
        });
        setEditingId(null);
        setShowForm(false);
        await fetchDrivers();
        success(`Driver ${editingId ? 'updated' : 'added'} successfully`);
      } else {
        setError(data.error || 'Failed to save driver');
        showError(data.error || 'Failed to save driver');
      }
    } catch (err) {
      setError('Error saving driver: ' + err.message);
      showError('Error saving driver: ' + err.message);
    }
  };

  const fetchDriverHistory = async (driver) => {
    setHistoryModalOpen(true);
    setSelectedDriverName(driver.name);
    setHistoryLoading(true);
    setSelectedDriverHistory(null);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/drivers/${driver.id}/trips`, {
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

  const handleEdit = (driver) => {
    setFormData({
      name: driver.name,
      phone: driver.phone,
      license_number: driver.license_number,
      license_expiry: driver.license_expiry || ''
    });
    setEditingId(driver.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!await confirm('Are you sure you want to delete this driver?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/drivers/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (data.success) {
        await fetchDrivers();
        success('Driver deleted successfully');
      } else {
        setError(data.error || 'Failed to delete driver');
        showError(data.error || 'Failed to delete driver');
      }
    } catch (err) {
      setError('Error deleting driver: ' + err.message);
      showError('Error deleting driver: ' + err.message);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: '',
      phone: '',
      license_number: '',
      license_expiry: ''
    });
    setEditingId(null);
    setShowForm(false);
    setError('');
  };

  const formatPhoneDisplay = (phone) => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    return phone;
  };

  const filteredDrivers = drivers.filter(driver => {
    if (filter === 'all') return true;
    const hasExpiry = driver.license_expiry && driver.license_expiry !== '';
    if (filter === 'with_expiry') return hasExpiry;
    if (filter === 'no_expiry') return !hasExpiry;
    return true;
  });

  if (loading) return (
    <section className="py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center">Loading drivers...</div>
      </div>
    </section>
  );

  return (
    <section className="py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">Driver Management</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-primary w-full sm:w-auto"
          >
            + Add Driver
          </button>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-300">
            {error}
          </div>
        )}

        <div className="mb-6 flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
          <button 
            onClick={() => setFilter('all')} 
            className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap flex-shrink-0 ${filter === 'all' ? 'bg-cuckoo-red text-white shadow' : 'bg-gray-800 text-gray-300 hover:text-white'}`}
          >
            All ({drivers.length})
          </button>
          <button 
            onClick={() => setFilter('with_expiry')} 
            className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap flex-shrink-0 ${filter === 'with_expiry' ? 'bg-cuckoo-red text-white shadow' : 'bg-gray-800 text-gray-300 hover:text-white'}`}
          >
            With Expiry ({drivers.filter(d => d.license_expiry && d.license_expiry !== '').length})
          </button>
          <button 
            onClick={() => setFilter('no_expiry')} 
            className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap flex-shrink-0 ${filter === 'no_expiry' ? 'bg-cuckoo-red text-white shadow' : 'bg-gray-800 text-gray-300 hover:text-white'}`}
          >
            No Expiry ({drivers.filter(d => !d.license_expiry || d.license_expiry === '').length})
          </button>
        </div>

        <Modal isOpen={showForm} title={editingId ? 'Edit Driver' : 'Add New Driver'} onClose={handleCancel} width="max-w-md">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Full Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="bg-zinc-700 text-white px-4 py-2 rounded-lg border border-zinc-600 focus:border-cuckoo-red outline-none"
              required
            />
            <input
              type="tel"
              placeholder="Phone (10 digits)"
              value={formData.phone}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                setFormData({ ...formData, phone: val });
              }}
              className="bg-zinc-700 text-white px-4 py-2 rounded-lg border border-zinc-600 focus:border-cuckoo-red outline-none"
              required
            />
            <input
              type="text"
              placeholder="License Number"
              value={formData.license_number}
              onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
              className="bg-zinc-700 text-white px-4 py-2 rounded-lg border border-zinc-600 focus:border-cuckoo-red outline-none"
              required
            />
            <input
              type="date"
              placeholder="License Expiry"
              value={formData.license_expiry}
              onChange={(e) => setFormData({ ...formData, license_expiry: e.target.value })}
              className="bg-zinc-700 text-white px-4 py-2 rounded-lg border border-zinc-600 focus:border-cuckoo-red outline-none"
            />
            <div className="col-span-1 sm:col-span-2 flex gap-3 mt-2">
              <button
                type="submit"
                className="flex-1 bg-cuckoo-red hover:bg-red-700 text-white px-4 py-2 rounded-lg transition font-medium"
              >
                {editingId ? 'Update Driver' : 'Add Driver'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 bg-zinc-700 hover:bg-zinc-600 text-white px-4 py-2 rounded-lg transition font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDrivers.map((driver) => (
            <div key={driver.id} className="bg-gray-900 rounded-xl overflow-hidden border border-gray-800 hover:border-gray-700 transition-all p-4 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-white">{driver.name}</h3>
                  <div className="text-sm text-gray-400 mt-1">{formatPhoneDisplay(driver.phone)}</div>
                </div>
                <div className="bg-gray-800 p-2 rounded-lg">
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">License</div>
                  <div className="font-mono text-sm text-white">{driver.license_number}</div>
                </div>
              </div>

              <div className="flex-grow">
                <div className="flex justify-between items-center p-3 bg-gray-800/50 rounded-lg mb-4">
                  <span className="text-sm text-gray-400">Expiry</span>
                  {driver.license_expiry ? (
                    <span className={`text-sm font-medium ${
                      new Date(driver.license_expiry) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                        ? 'text-red-400'
                        : 'text-green-400'
                    }`}>
                      {formatDate(driver.license_expiry)}
                    </span>
                  ) : (
                    <span className="text-sm text-gray-500">N/A</span>
                  )}
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t border-gray-800 mt-auto">
                <button
                  onClick={() => fetchDriverHistory(driver)}
                  className="flex-1 px-3 py-2 bg-purple-900/20 hover:bg-purple-900/40 text-purple-400 rounded text-sm transition-colors flex items-center justify-center gap-2"
                >
                  <History className="w-4 h-4" /> History
                </button>
                <button
                  onClick={() => handleEdit(driver)}
                  className="flex-1 px-3 py-2 bg-blue-900/20 hover:bg-blue-900/40 text-blue-400 rounded text-sm transition-colors flex items-center justify-center gap-2"
                >
                  <Edit2 className="w-4 h-4" /> Edit
                </button>
                <button
                  onClick={() => handleDelete(driver.id)}
                  className="flex-1 px-3 py-2 bg-red-900/20 hover:bg-red-900/40 text-red-400 rounded text-sm transition-colors flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredDrivers.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            No drivers found. {filter !== 'all' && 'Try changing the filter.'}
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
                          {trip.driver_allowance && (
                            <div className="text-xs text-cuckoo-red font-medium">
                              ₹{Number(trip.driver_allowance).toLocaleString()}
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
    </section>
  );
}
