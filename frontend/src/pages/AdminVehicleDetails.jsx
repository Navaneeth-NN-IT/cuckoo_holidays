import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import VehiclePhotoGallery from '../components/VehiclePhotoGallery';
import VehiclePhotoUpload from '../components/VehiclePhotoUpload';
import { ArrowLeft } from 'lucide-react';
import { formatDate } from '../utils/dateUtils';

export default function AdminVehicleDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const fetchDetails = async () => {
    setLoading(true);
    setError('');
    const token = localStorage.getItem('token');
    try {
      const vRes = await fetch(`/api/vehicles/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const vData = await vRes.json();
      if (!vData.success) throw new Error(vData.error || 'Failed to fetch vehicle');
      setVehicle(vData.data);
      const hRes = await fetch(`/api/vehicles/${id}/history`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const hData = await hRes.json();
      if (!hData.success) throw new Error(hData.error || 'Failed to fetch history');
      setHistory(hData.data || []);
      setStatus(hData.status || (vData.data.is_active ? 'Active' : 'Inactive'));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-400">Loading vehicle details...</div>;
  if (error) return <div className="p-8 text-center text-red-400">{error}</div>;
  if (!vehicle) return null;

  return (
    <section className="py-6">
      <div className="max-w-4xl mx-auto px-4">
        <button onClick={() => navigate(-1)} className="mb-6 flex items-center gap-2 text-cuckoo-red hover:underline">
          <ArrowLeft size={18} /> Back to Vehicles
        </button>
        <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-black rounded-2xl shadow-lg border border-gray-700 p-8 mb-8">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-white mb-2">{vehicle.vehicle_number}</h2>
              <div className="flex flex-wrap gap-2 text-sm text-gray-400 mb-2">
                <span className="bg-gray-800 px-2 py-1 rounded">{vehicle.vehicle_type}</span>
                <span className="bg-gray-800 px-2 py-1 rounded">{vehicle.seating_capacity} seats</span>
                <span className="bg-gray-800 px-2 py-1 rounded">{vehicle.fuel_type}</span>
                <span className="bg-gray-800 px-2 py-1 rounded">Owner: <span className="text-gray-200">{vehicle.owner_name}</span></span>
              </div>
              <div className="mb-2">
                <span className="text-xs text-gray-400 font-semibold">Insurance Expiry:</span>
                {vehicle.insurance_expiry ? (
                  <span className={`ml-2 text-xs ${
                    new Date(vehicle.insurance_expiry) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                      ? 'text-red-400 font-semibold'
                      : 'text-gray-300'
                  }`}>
                    {formatDate(vehicle.insurance_expiry)}
                  </span>
                ) : (
                  <span className="ml-2 text-gray-500">N/A</span>
                )}
              </div>
              <div className="mb-2">
                <span className="text-xs text-gray-400 font-semibold">Status:</span>
                <span className={`ml-2 px-3 py-1 rounded-full text-xs font-semibold ${
                  status === 'On a Trip'
                    ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-800'
                    : 'bg-green-900/30 text-green-400 border border-green-800'
                }`}>
                  {status}
                </span>
              </div>
            </div>
            <div className="flex-1">
              <VehiclePhotoGallery vehicleId={vehicle.id} />
              <VehiclePhotoUpload vehicleId={vehicle.id} onUpload={fetchDetails} />
            </div>
          </div>
        </div>
        <div className="bg-gray-900 rounded-xl shadow border border-gray-700 p-6">
          <h3 className="text-xl font-bold text-white mb-4">Trip History</h3>
          {history.length > 0 ? (
            <div>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-xs border border-gray-700 rounded-lg">
                  <thead>
                    <tr className="bg-gray-900/60">
                      <th className="p-2 text-left text-gray-400">Trip</th>
                      <th className="p-2 text-left text-gray-400">Dates</th>
                      <th className="p-2 text-left text-gray-400">KM</th>
                      <th className="p-2 text-left text-gray-400">Mileage</th>
                      <th className="p-2 text-left text-gray-400">Rent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((trip) => (
                      <tr key={trip.trip_id} className="hover:bg-gray-800/40 border-t border-gray-800">
                        <td className="p-2 text-white">{trip.trip_name}</td>
                        <td className="p-2 text-gray-300">{formatDate(trip.start_date)} - {formatDate(trip.end_date)}</td>
                        <td className="p-2 text-gray-300">{trip.total_km}</td>
                        <td className="p-2 text-gray-300">{trip.mileage}</td>
                        <td className="p-2 text-gray-300">₹{trip.rent_cost}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="md:hidden space-y-3">
                {history.map((trip) => (
                  <div key={trip.trip_id} className="bg-gray-800/50 border border-gray-700 rounded-lg p-3">
                    <div className="font-semibold text-white mb-1">{trip.trip_name}</div>
                    <div className="text-xs text-gray-400 mb-2">{formatDate(trip.start_date)} - {formatDate(trip.end_date)}</div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="bg-gray-700/50 p-2 rounded text-center">
                        <div className="text-gray-400">KM</div>
                        <div className="text-white font-medium">{trip.total_km}</div>
                      </div>
                      <div className="bg-gray-700/50 p-2 rounded text-center">
                        <div className="text-gray-400">Mileage</div>
                        <div className="text-white font-medium">{trip.mileage}</div>
                      </div>
                      <div className="bg-gray-700/50 p-2 rounded text-center">
                        <div className="text-gray-400">Rent</div>
                        <div className="text-white font-medium">₹{trip.rent_cost}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-gray-500">No trip history for this vehicle.</div>
          )}
        </div>
      </div>
    </section>
  );
}
