import React, { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import { useNavigate } from 'react-router-dom';

import { Plus, Edit2, Trash2, Power, Image as ImageIcon } from 'lucide-react';
import { useConfirm } from '../context/ConfirmContext';
import { useToast } from '../context/ToastContext';
import VehiclePhotoUpload from '../components/VehiclePhotoUpload';
import VehiclePhotoGallery from '../components/VehiclePhotoGallery';
import { formatDate } from '../utils/dateUtils';

export default function AdminVehicles() {
    const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [vehicleHistories, setVehicleHistories] = useState({});
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(false);
  const { success, error: showError } = useToast();

  // Fetch vehicle histories after vehicles are loaded
  useEffect(() => {
    if (vehicles.length > 0) {
      fetchAllVehicleHistories();
    }
    // eslint-disable-next-line
  }, [vehicles]);

  const fetchAllVehicleHistories = async () => {
    const token = localStorage.getItem('token');
    const histories = {};
    await Promise.all(vehicles.map(async (vehicle) => {
      try {
        const res = await fetch(`/api/vehicles/${vehicle.id}/history`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) {
          histories[vehicle.id] = data;
        }
      } catch (err) {
        histories[vehicle.id] = { error: err.message };
      }
    }));
    setVehicleHistories(histories);
  };
  const { confirm } = useConfirm();
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [formData, setFormData] = useState({
    owner_id: '',
    vehicle_number: '',
    vehicle_type: 'Hatchback',
    seating_capacity: 4,
    fuel_type: 'petrol',
    insurance_expiry: '',
    fc_expiry: '',
    permit_expiry: ''
  });

  // Fetch vehicles and owners
  useEffect(() => {
    fetchVehicles();
    fetchOwners();
  }, []);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('/api/vehicles', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (data.success) {
        setVehicles(data.data);
      } else {
        setError(data.error || 'Failed to fetch vehicles');
      }
    } catch (err) {
      setError('Error fetching vehicles: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchOwners = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/vehicle-owners', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (data.success) {
        setOwners(data.data);
      }
    } catch (err) {
      console.error('Error fetching owners:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const method = editingId ? 'PUT' : 'POST';
      const url = editingId ? `/api/vehicles/${editingId}` : '/api/vehicles';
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
          owner_id: '',
          vehicle_number: '',
          vehicle_type: 'Hatchback',
          seating_capacity: 4,
          fuel_type: 'petrol',
          insurance_expiry: '',
          fc_expiry: '',
          permit_expiry: ''
        });
        setEditingId(null);
        setShowForm(false);
        await fetchVehicles();
        success(`Vehicle ${editingId ? 'updated' : 'added'} successfully`);
      } else {
        setError(data.error || 'Failed to save vehicle');
        showError(data.error || 'Failed to save vehicle');
      }
    } catch (err) {
      setError('Error saving vehicle: ' + err.message);
      showError('Error saving vehicle: ' + err.message);
    }
  };

  const handleEdit = (vehicle) => {
    setFormData({
      owner_id: vehicle.owner_id,
      vehicle_number: vehicle.vehicle_number,
      vehicle_type: vehicle.vehicle_type,
      seating_capacity: vehicle.seating_capacity,
      fuel_type: vehicle.fuel_type,
      insurance_expiry: vehicle.insurance_expiry || '',
      fc_expiry: vehicle.fc_expiry || '',
      permit_expiry: vehicle.permit_expiry || ''
    });
    setEditingId(vehicle.id);
    setShowForm(true);
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/vehicles/${id}/toggle`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (data.success) {
        await fetchVehicles();
        success(`Vehicle ${currentStatus ? 'deactivated' : 'activated'} successfully`);
      } else {
        setError(data.error || 'Failed to toggle vehicle status');
        showError(data.error || 'Failed to toggle vehicle status');
      }
    } catch (err) {
      setError('Error toggling status: ' + err.message);
      showError('Error toggling status: ' + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!await confirm('Are you sure you want to delete this vehicle?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/vehicles/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (data.success) {
        await fetchVehicles();
        success('Vehicle deleted successfully');
      } else {
        setError(data.error || 'Failed to delete vehicle');
        showError(data.error || 'Failed to delete vehicle');
      }
    } catch (err) {
      setError('Error deleting vehicle: ' + err.message);
      showError('Error deleting vehicle: ' + err.message);
    }
  };

  const handleCancel = () => {
    setFormData({
      owner_id: '',
      vehicle_number: '',
      vehicle_type: 'Hatchback',
      seating_capacity: 4,
      fuel_type: 'petrol',
      insurance_expiry: '',
      fc_expiry: '',
      permit_expiry: ''
    });
    setEditingId(null);
    setShowForm(false);
    setError('');
  };

  const filteredVehicles = vehicles.filter(vehicle => {
    if (filter === 'all') return true;
    if (filter === 'active') return vehicle.is_active == 1;
    if (filter === 'inactive') return vehicle.is_active == 0;
    return true;
  });

  if (loading) return (
    <section className="py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center">Loading vehicles...</div>
      </div>
    </section>
  );

  return (
    <section className="py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">Vehicle Management</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-primary w-full sm:w-auto"
          >
            + Add Vehicle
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
            All ({vehicles.length})
          </button>
          <button 
            onClick={() => setFilter('active')} 
            className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap flex-shrink-0 ${filter === 'active' ? 'bg-cuckoo-red text-white shadow' : 'bg-gray-800 text-gray-300 hover:text-white'}`}
          >
            Active ({vehicles.filter(v => v.is_active == 1).length})
          </button>
          <button 
            onClick={() => setFilter('inactive')} 
            className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap flex-shrink-0 ${filter === 'inactive' ? 'bg-cuckoo-red text-white shadow' : 'bg-gray-800 text-gray-300 hover:text-white'}`}
          >
            Inactive ({vehicles.filter(v => v.is_active == 0).length})
          </button>
        </div>

        {showForm && (
          <Modal isOpen={showForm} title={editingId ? 'Edit Vehicle' : 'Add New Vehicle'} onClose={handleCancel} width="max-w-lg">
            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <select
                value={formData.owner_id}
                onChange={(e) => setFormData({ ...formData, owner_id: e.target.value })}
                className="bg-zinc-700 text-white px-4 py-2 rounded-lg border border-zinc-600 focus:border-cuckoo-red outline-none w-full"
                required
              >
                <option value="">Select Owner</option>
                {owners.map((owner) => (
                  <option key={owner.id} value={owner.id}>
                    {owner.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Vehicle Number"
                value={formData.vehicle_number}
                onChange={(e) => setFormData({ ...formData, vehicle_number: e.target.value })}
                className="bg-zinc-700 text-white px-4 py-2 rounded-lg border border-zinc-600 focus:border-cuckoo-red outline-none w-full"
                required
              />
              <select
                value={formData.vehicle_type}
                onChange={(e) => setFormData({ ...formData, vehicle_type: e.target.value })}
                className="bg-zinc-700 text-white px-4 py-2 rounded-lg border border-zinc-600 focus:border-cuckoo-red outline-none w-full"
              >
                <option value="Hatchback">Hatchback</option>
                <option value="Sedan">Sedan</option>
                <option value="SUV">SUV</option>
                <option value="Tempo Traveller">Tempo Traveller</option>
                <option value="Mini Bus">Mini Bus</option>
                <option value="25 Seater Traveller">25 Seater Traveller</option>
                <option value="35 Seater Bus">35 Seater Bus</option>
                <option value="45 Seater Bus">45 Seater Bus</option>
              </select>
              <input
                type="number"
                placeholder="Seating Capacity"
                value={formData.seating_capacity}
                onChange={(e) => setFormData({ ...formData, seating_capacity: Math.max(1, parseInt(e.target.value) || 1) })}
                className="bg-zinc-700 text-white px-4 py-2 rounded-lg border border-zinc-600 focus:border-cuckoo-red outline-none w-full"
                min="1"
                max="60"
                required
              />
              <select
                value={formData.fuel_type}
                onChange={(e) => setFormData({ ...formData, fuel_type: e.target.value })}
                className="bg-zinc-700 text-white px-4 py-2 rounded-lg border border-zinc-600 focus:border-cuckoo-red outline-none w-full"
              >
                <option value="petrol">Petrol</option>
                <option value="diesel">Diesel</option>
                <option value="cng">CNG</option>
                <option value="electric">Electric</option>
              </select>
              <input
                type="date"
                placeholder="YYYY-MM-DD (Insurance Expiry)"
                value={formData.insurance_expiry}
                onChange={(e) => setFormData({ ...formData, insurance_expiry: e.target.value })}
                className="bg-zinc-700 text-white px-4 py-2 rounded-lg border border-zinc-600 focus:border-cuckoo-red outline-none w-full"
              />
              <input
                type="date"
                placeholder="YYYY-MM-DD (FC Expiry)"
                value={formData.fc_expiry}
                onChange={(e) => setFormData({ ...formData, fc_expiry: e.target.value })}
                className="bg-zinc-700 text-white px-4 py-2 rounded-lg border border-zinc-600 focus:border-cuckoo-red outline-none w-full"
              />
              <input
                type="date"
                placeholder="YYYY-MM-DD (Permit Expiry)"
                value={formData.permit_expiry}
                onChange={(e) => setFormData({ ...formData, permit_expiry: e.target.value })}
                className="bg-zinc-700 text-white px-4 py-2 rounded-lg border border-zinc-600 focus:border-cuckoo-red outline-none w-full"
              />
              <div className="col-span-1 sm:col-span-2 flex gap-3 mt-2">
                <button
                  type="submit"
                  className="flex-1 bg-cuckoo-red hover:bg-red-700 text-white px-4 py-2 rounded-lg transition font-medium"
                >
                  {editingId ? 'Update Vehicle' : 'Add Vehicle'}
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
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {filteredVehicles.map((vehicle) => {
            const historyData = vehicleHistories[vehicle.id] || {};
            return (
              <div key={vehicle.id} className="bg-gradient-to-br from-gray-900 via-gray-800 to-black rounded-2xl shadow-lg border border-gray-700 p-5 flex flex-col h-full transition hover:scale-[1.02] hover:shadow-2xl">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg text-white cursor-pointer hover:underline" onClick={() => navigate(`/admin/vehicles/${vehicle.id}`)}>{vehicle.vehicle_number}</span>
                    <span title="View Photos"><ImageIcon size={16} className="text-cuckoo-red" /></span>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${
                    historyData.status === 'On a Trip'
                      ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-800'
                      : 'bg-green-900/30 text-green-400 border border-green-800'
                  }`}>
                    {historyData.status || (vehicle.is_active ? 'Active' : 'Inactive')}
                  </span>
                </div>
                
                <div className="flex flex-wrap gap-2 text-xs text-gray-400 mb-4">
                  <span className="bg-gray-800 px-2 py-1 rounded border border-gray-700">{vehicle.vehicle_type}</span>
                  <span className="bg-gray-800 px-2 py-1 rounded border border-gray-700">{vehicle.seating_capacity} seats</span>
                  <span className="bg-gray-800 px-2 py-1 rounded border border-gray-700 capitalize">{vehicle.fuel_type}</span>
                </div>

                <div className="mb-4 text-sm">
                  <div className="flex justify-between mb-1">
                    <span className="text-gray-500">Owner:</span>
                    <span className="text-gray-300 font-medium">{vehicle.owner_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Insurance:</span>
                    {vehicle.insurance_expiry ? (
                      <span className={`${
                        new Date(vehicle.insurance_expiry) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                          ? 'text-red-400 font-semibold'
                          : 'text-gray-300'
                      }`}>
                        {formatDate(vehicle.insurance_expiry)}
                      </span>
                    ) : (
                      <span className="text-gray-500">N/A</span>
                    )}
                  </div>
                </div>

                <div className="mb-4">
                  <VehiclePhotoGallery vehicleId={vehicle.id} />
                  <div className="mt-2">
                    <VehiclePhotoUpload vehicleId={vehicle.id} onUpload={() => {}} />
                  </div>
                </div>

                <div className="mb-4 flex-grow">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Recent Trips</span>
                    {historyData.data && historyData.data.length > 5 && (
                      <button className="text-cuckoo-red text-xs hover:underline" onClick={() => navigate(`/admin/vehicles/${vehicle.id}`)}>
                        View All
                      </button>
                    )}
                  </div>
                  
                  {historyData.data && historyData.data.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs border border-gray-700 rounded-lg overflow-hidden">
                        <thead>
                          <tr className="bg-gray-800 text-gray-400">
                            <th className="p-2 text-left font-medium">Trip</th>
                            <th className="p-2 text-left font-medium">Date</th>
                            <th className="p-2 text-right font-medium">Rent</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                          {historyData.data.slice(0, 3).map((trip) => (
                            <tr key={trip.trip_id} className="bg-gray-900/50">
                              <td className="p-2 text-gray-300 truncate max-w-[80px]">{trip.trip_name}</td>
                              <td className="p-2 text-gray-400 whitespace-nowrap">{formatDate(trip.start_date)}</td>
                              <td className="p-2 text-right text-cuckoo-red font-medium">₹{trip.rent_cost}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-4 bg-gray-900/50 rounded-lg border border-gray-800 text-xs text-gray-500">
                      No trip history available
                    </div>
                  )}
                </div>

                <div className="flex gap-2 pt-4 border-t border-gray-800 mt-auto">
                  <button
                    onClick={() => handleEdit(vehicle)}
                    className="flex-1 flex items-center justify-center gap-2 bg-blue-900/20 text-blue-400 rounded-lg hover:bg-blue-900/40 text-sm py-2 transition-colors"
                  >
                    <Edit2 size={14} /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(vehicle.id)}
                    className="flex-1 flex items-center justify-center gap-2 bg-red-900/20 text-red-400 rounded-lg hover:bg-red-900/40 text-sm py-2 transition-colors"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {filteredVehicles.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            No vehicles found. {filter !== 'all' && 'Try changing the filter.'}
          </div>
        )}
      </div>
    </section>
  );
}
