import React, { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { useConfirm } from '../context/ConfirmContext';
import { useToast } from '../context/ToastContext';

export default function AdminVehicleOwners() {
  const { confirm } = useConfirm();
  const { success, error: showError } = useToast();
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    owner_type: 'company'
  });

  // Fetch owners
  useEffect(() => {
    fetchOwners();
  }, []);

  const fetchOwners = async () => {
    try {
      setLoading(true);
      
      const token = localStorage.getItem('token');
      const response = await fetch('/api/vehicle-owners', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        setOwners(data.data);
        setError('');
      } else {
        setError(data.error || 'Failed to fetch owners');
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError('Error fetching owners: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const method = editingId ? 'PUT' : 'POST';
      const url = editingId
        ? `/api/vehicle-owners/${editingId}`
        : '/api/vehicle-owners';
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
        setFormData({ name: '', contact: '', owner_type: 'company' });
        setEditingId(null);
        setShowForm(false);
        await fetchOwners();
        success(`Owner ${editingId ? 'updated' : 'added'} successfully`);
      } else {
        setError(data.error || 'Failed to save owner');
        showError(data.error || 'Failed to save owner');
      }
    } catch (err) {
      setError('Error saving owner: ' + err.message);
      showError('Error saving owner: ' + err.message);
    }
  };

  const handleEdit = (owner) => {
    setFormData({
      name: owner.name,
      contact: owner.contact,
      owner_type: owner.owner_type
    });
    setEditingId(owner.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!await confirm('Are you sure you want to delete this owner?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/vehicle-owners/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (data.success) {
        await fetchOwners();
        success('Owner deleted successfully');
      } else {
        setError(data.error || 'Failed to delete owner');
        showError(data.error || 'Failed to delete owner');
      }
    } catch (err) {
      setError('Error deleting owner: ' + err.message);
      showError('Error deleting owner: ' + err.message);
    }
  };

  const handleCancel = () => {
    setFormData({ name: '', contact: '', owner_type: 'company' });
    setEditingId(null);
    setShowForm(false);
    setError('');
  };

  const filteredOwners = owners.filter(owner => {
    if (filter === 'all') return true;
    return owner.owner_type === filter;
  });

  if (loading) return (
    <section className="py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center">Loading vehicle owners...</div>
      </div>
    </section>
  );

  return (
    <section className="py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">Vehicle Owners</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-primary w-full sm:w-auto"
          >
            + Add Owner
          </button>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-300">
            {error}
          </div>
        )}

        <div className="mb-6 flex flex-wrap gap-2">
          <button 
            onClick={() => setFilter('all')} 
            className={`px-4 py-2 rounded-lg flex-grow sm:flex-grow-0 ${filter === 'all' ? 'bg-cuckoo-red text-white shadow' : 'bg-gray-800 text-gray-300 hover:text-white'}`}
          >
            All ({owners.length})
          </button>
          <button 
            onClick={() => setFilter('company')} 
            className={`px-4 py-2 rounded-lg flex-grow sm:flex-grow-0 ${filter === 'company' ? 'bg-cuckoo-red text-white shadow' : 'bg-gray-800 text-gray-300 hover:text-white'}`}
          >
            Company ({owners.filter(o => o.owner_type === 'company').length})
          </button>
          <button 
            onClick={() => setFilter('vendor')} 
            className={`px-4 py-2 rounded-lg flex-grow sm:flex-grow-0 ${filter === 'vendor' ? 'bg-cuckoo-red text-white shadow' : 'bg-gray-800 text-gray-300 hover:text-white'}`}
          >
            Vendor ({owners.filter(o => o.owner_type === 'vendor').length})
          </button>
        </div>

        <Modal isOpen={showForm} title={editingId ? 'Edit Owner' : 'Add New Owner'} onClose={handleCancel} width="max-w-md">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Full Owner Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
              required
            />
            <input
              type="text"
              placeholder="Phone or Email (e.g. +91-9876543210, owner@email.com)"
              value={formData.contact}
              onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
              className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
              required
            />
            <select
              value={formData.owner_type}
              onChange={(e) => setFormData({ ...formData, owner_type: e.target.value })}
              className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
            >
              <option value="company">Company</option>
              <option value="vendor">Vendor</option>
            </select>
            <div className="flex gap-3 mt-2">
              <button
                type="submit"
                className="px-6 py-2 bg-cuckoo-red hover:bg-red-700 text-white rounded-lg transition font-medium"
              >
                {editingId ? 'Update' : 'Add'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOwners.map((owner) => (
            <div key={owner.id} className="bg-gray-900 rounded-xl overflow-hidden border border-gray-800 hover:border-gray-700 transition-all p-5 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-white">{owner.name}</h3>
                  <div className="text-sm text-gray-400 mt-1">{owner.contact}</div>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  owner.owner_type === 'company'
                    ? 'bg-blue-900/30 text-blue-400 border border-blue-800'
                    : 'bg-purple-900/30 text-purple-400 border border-purple-800'
                }`}>
                  {owner.owner_type}
                </span>
              </div>

              <div className="flex-grow">
                <div className="flex items-center text-sm text-gray-400 mb-4">
                  <span className="font-semibold text-cuckoo-red mr-1">{owner.vehicle_count || 0}</span>
                  vehicles registered
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t border-gray-800 mt-auto">
                <button
                  onClick={() => handleEdit(owner)}
                  className="flex-1 px-3 py-2 bg-blue-900/20 hover:bg-blue-900/40 text-blue-400 rounded text-sm transition-colors flex items-center justify-center gap-2"
                >
                  <Edit2 className="w-4 h-4" /> Edit
                </button>
                <button
                  onClick={() => handleDelete(owner.id)}
                  className="flex-1 px-3 py-2 bg-red-900/20 hover:bg-red-900/40 text-red-400 rounded text-sm transition-colors flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredOwners.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            No owners found. {filter !== 'all' && 'Try changing the filter.'}
          </div>
        )}
      </div>
    </section>
  );
}
