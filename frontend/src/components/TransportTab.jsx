import React, { useState, useEffect } from 'react';

import { Truck, User, Fuel, Calculator } from 'lucide-react';
import VehiclePhotoGalleryUser from './VehiclePhotoGalleryUser';

const TransportTab = ({ tripId, tripData, readOnly = false }) => {
  const [transport, setTransport] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [actingDrivers, setActingDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    vehicle_id: '',
    driver_id: '',
    acting_driver_id: '',
    start_km: '',
    end_km: '',
    fuel_litres: '',
    fuel_price_per_litre: '',
    rent_cost: '',
    driver_allowance: '',
    acting_driver_allowance: ''
  });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTransportData();
    fetchAvailableOptions();
  }, [tripId]);

  const fetchTransportData = async () => {
    try {
      const [transportRes, expensesRes] = await Promise.all([
        fetch(`/api/trips/${tripId}/transport`),
        fetch(`/api/trips/${tripId}/expenses`)
      ]);

      const transportResult = await transportRes.json();
      const expensesResult = await expensesRes.json();

      let newFormData = { ...formData };

      if (transportResult.success && transportResult.data) {
        setTransport(transportResult.data);
        newFormData = {
          ...newFormData,
          vehicle_id: transportResult.data.vehicle_id || '',
          driver_id: transportResult.data.driver_id || '',
          acting_driver_id: transportResult.data.acting_driver_id || '',
          start_km: transportResult.data.start_km || '',
          end_km: transportResult.data.end_km || '',
          fuel_litres: transportResult.data.fuel_litres || '',
          fuel_price_per_litre: transportResult.data.fuel_price_per_litre || '',
          rent_cost: transportResult.data.rent_cost || ''
        };
      }

      if (expensesResult.success && expensesResult.data) {
        newFormData = {
          ...newFormData,
          driver_allowance: expensesResult.data.driver_allowance || '',
          acting_driver_allowance: expensesResult.data.acting_driver_allowance || ''
        };
      }

      setFormData(newFormData);
    } catch (error) {
      console.error('Error fetching transport data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableOptions = async () => {
    try {
      const params = new URLSearchParams();
      if (tripData?.start_date) params.append('start_date', tripData.start_date);
      if (tripData?.end_date) params.append('end_date', tripData.end_date);

      const [vehiclesRes, driversRes, actingDriversRes] = await Promise.all([
        fetch(`/api/transport/available-vehicles?${params}`),
        fetch(`/api/transport/available-drivers?${params}`),
        fetch(`/api/transport/available-acting-drivers?${params}`)
      ]);

      const vehiclesData = await vehiclesRes.json();
      const driversData = await driversRes.json();
      const actingDriversData = await actingDriversRes.json();

      if (vehiclesData.success) {
        setVehicles(vehiclesData.data.filter(v => v.is_active == 1));
      }
      if (driversData.success) {
        setDrivers(driversData.data);
      }
      if (actingDriversData.success) {
        setActingDrivers(actingDriversData.data);
      }
    } catch (error) {
      console.error('Error fetching options:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    // Validation
    if (!formData.vehicle_id) {
      setError('Please select a vehicle');
      setSaving(false);
      return;
    }

    try {
      const method = transport ? 'PUT' : 'POST';
      
      // Update transport details
      const transportResponse = await fetch(`/api/trips/${tripId}/transport`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          start_km: formData.start_km || 0,
          end_km: formData.end_km || 0,
          fuel_litres: formData.fuel_litres || 0,
          fuel_price_per_litre: formData.fuel_price_per_litre || 0,
          rent_cost: formData.rent_cost || 0
        })
      });

      const transportResult = await transportResponse.json();

      // Update driver expenses
      const expensesResponse = await fetch(`/api/trips/${tripId}/expenses`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          driver_allowance: formData.driver_allowance || 0,
          acting_driver_allowance: formData.acting_driver_allowance || 0
        })
      });

      const expensesResult = await expensesResponse.json();

      if (transportResult.success && expensesResult.success) {
        await fetchTransportData();
        setError('');
      } else {
        setError(transportResult.error || expensesResult.error || 'Failed to save data');
      }
    } catch (error) {
      console.error('Error saving transport:', error);
      setError('Error saving transport: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const calculateTotalKm = () => {
    const start = parseInt(formData.start_km) || 0;
    const end = parseInt(formData.end_km) || 0;
    return Math.max(end - start, 0);
  };

  const calculateFuelCost = () => {
    const litres = parseFloat(formData.fuel_litres) || 0;
    const price = parseFloat(formData.fuel_price_per_litre) || 0;
    return litres * price;
  };

  const calculateMileage = () => {
    const km = calculateTotalKm();
    const litres = parseFloat(formData.fuel_litres) || 0;
    if (litres <= 0) return '0.00';
    return (km / litres).toFixed(2);
  };

  if (loading) return <div className="p-4">Loading transport data...</div>;

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-300">
          {error}
        </div>
      )}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Truck className="h-5 w-5" />
          Vehicle & Driver Assignment
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Vehicle</label>
              <select
                value={formData.vehicle_id}
                onChange={(e) => setFormData(prev => ({ ...prev, vehicle_id: e.target.value }))}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
              >
                <option value="">Select vehicle</option>
                {vehicles.map(vehicle => (
                  <option key={vehicle.id} value={vehicle.id.toString()}>
                    {vehicle.vehicle_number} - {vehicle.vehicle_type} ({vehicle.seating_capacity} seats)
                    {vehicle.owner_type === 'vendor' && ' - Rented'}
                  </option>
                ))}
              </select>
              {formData.vehicle_id && (
                <VehiclePhotoGalleryUser vehicleId={formData.vehicle_id} />
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Rent Cost (₹)</label>
              <input
                type="number"
                step="0.01"
                value={formData.rent_cost}
                onChange={(e) => setFormData(prev => ({ ...prev, rent_cost: e.target.value }))}
                placeholder="Enter rent cost if applicable"
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Driver</label>
              <select
                value={formData.driver_id}
                onChange={(e) => setFormData(prev => ({ ...prev, driver_id: e.target.value }))}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
              >
                <option value="">Select driver</option>
                {drivers.map(driver => (
                  <option key={driver.id} value={driver.id.toString()}>
                    {driver.name} - {driver.phone}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Driver Allowance (₹)</label>
              <input
                type="number"
                step="0.01"
                value={formData.driver_allowance}
                onChange={(e) => setFormData(prev => ({ ...prev, driver_allowance: e.target.value }))}
                placeholder="Enter driver allowance"
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Acting Driver (if any)</label>
              <select
                value={formData.acting_driver_id}
                onChange={(e) => setFormData(prev => ({ ...prev, acting_driver_id: e.target.value }))}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
              >
                <option value="">No acting driver</option>
                {actingDrivers.map(driver => (
                  <option key={driver.id} value={driver.id.toString()}>
                    {driver.name} - {driver.phone}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Acting Driver Allowance (₹)</label>
              <input
                type="number"
                step="0.01"
                value={formData.acting_driver_allowance}
                onChange={(e) => setFormData(prev => ({ ...prev, acting_driver_allowance: e.target.value }))}
                placeholder="Enter acting driver allowance"
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
              />
            </div>
          </div>

          {!readOnly && (
            <button
              type="submit"
              disabled={saving || !formData.vehicle_id}
              className="px-6 py-2 bg-cuckoo-red hover:bg-red-700 disabled:bg-gray-600 text-white rounded-lg transition font-medium"
            >
              {saving ? 'Saving...' : transport ? 'Update Assignment' : 'Assign Transport'}
            </button>
          )}
        </form>
      </div>

      {transport && (
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Fuel className="h-5 w-5" />
            Fuel & KM Tracking
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Start KM</label>
                <input
                  type="number"
                  value={formData.start_km}
                  onChange={(e) => setFormData(prev => ({ ...prev, start_km: e.target.value }))}
                  placeholder="Starting odometer"
                  className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">End KM</label>
                <input
                  type="number"
                  value={formData.end_km}
                  onChange={(e) => setFormData(prev => ({ ...prev, end_km: e.target.value }))}
                  placeholder="Ending odometer"
                  className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Fuel Litres</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.fuel_litres}
                  onChange={(e) => setFormData(prev => ({ ...prev, fuel_litres: e.target.value }))}
                  placeholder="Total fuel consumed"
                  className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Fuel Price/Litre (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.fuel_price_per_litre}
                  onChange={(e) => setFormData(prev => ({ ...prev, fuel_price_per_litre: e.target.value }))}
                  placeholder="Price per litre"
                  className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                />
              </div>
            </div>

            {!readOnly && (
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-cuckoo-red hover:bg-red-700 disabled:bg-gray-600 text-white rounded-lg transition font-medium"
              >
                {saving ? 'Updating...' : 'Update Fuel & KM Data'}
              </button>
            )}
          </form>
        </div>
      )}

      {transport && (
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Transport Summary
          </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-blue-900/30 border border-blue-800 rounded-lg">
                <div className="text-2xl font-bold text-blue-400">{calculateTotalKm()}</div>
                <div className="text-sm text-gray-400">Total KM</div>
              </div>
              
              <div className="text-center p-4 bg-green-900/30 border border-green-800 rounded-lg">
                <div className="text-2xl font-bold text-green-400">{calculateMileage()}</div>
                <div className="text-sm text-gray-400">Mileage (km/l)</div>
              </div>
              
              <div className="text-center p-4 bg-orange-900/30 border border-orange-800 rounded-lg">
                <div className="text-2xl font-bold text-orange-400">₹{calculateFuelCost().toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</div>
                <div className="text-sm text-gray-400">Fuel Cost</div>
              </div>
              
              <div className="text-center p-4 bg-purple-900/30 border border-purple-800 rounded-lg">
                <div className="text-2xl font-bold text-purple-400">
                  ₹{(calculateFuelCost() + (parseFloat(formData.rent_cost) || 0)).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                </div>
                <div className="text-sm text-gray-400">Total Transport Cost</div>
              </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default TransportTab;