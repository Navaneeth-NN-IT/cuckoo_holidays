import React, { useState, useEffect } from 'react'
import { Calendar, Users, Car, User as UserIcon, AlertCircle, CheckCircle, MapPin, X, Clock } from 'lucide-react'
import { formatDate } from '../utils/dateUtils'
import Modal from '../components/Modal'

export default function AdminTripPlanning() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [persons, setPersons] = useState(1)
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  
  // Details Modal State
  const [selectedItem, setSelectedItem] = useState(null)
  const [itemDetails, setItemDetails] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)

  const checkAvailability = async () => {
    setLoading(true)
    setError('')
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/admin/trip-planning/check?date=${date}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const json = await res.json()
      if (json.success) {
        setData(json.data)
      } else {
        setError(json.error || 'Failed to fetch data')
      }
    } catch (err) {
      setError('Error checking availability')
    } finally {
      setLoading(false)
    }
  }

  const handleItemClick = async (type, item) => {
    setSelectedItem({ type, ...item })
    setDetailsLoading(true)
    setItemDetails(null)

    try {
      const token = localStorage.getItem('token')
      let url = ''
      
      if (type === 'driver') {
        url = `/api/drivers/${item.id}/trips`
      } else if (type === 'acting_driver') {
        url = `/api/acting-drivers/${item.id}/trips`
      } else if (type === 'trip') {
        // For trips, we might just show basic info or fetch details if needed
        // But for now, let's just use the item data we already have
        setItemDetails(item)
        setDetailsLoading(false)
        return
      }

      if (url) {
        const res = await fetch(url, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        const json = await res.json()
        if (json.success) {
          setItemDetails(json.data)
        }
      }
    } catch (err) {
      console.error('Error fetching details:', err)
    } finally {
      setDetailsLoading(false)
    }
  }

  useEffect(() => {
    checkAvailability()
  }, [date])

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-2">Rough Trip Planning</h1>
        <p className="text-gray-400">Check resource availability for a specific date.</p>
      </div>

      {/* Controls */}
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 mb-8 flex flex-wrap gap-6 items-end">
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">Date</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-white w-5 h-5" />
            <input 
              type="date" 
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-gray-900 border border-gray-700 text-white pl-10 pr-4 py-2 rounded-lg focus:border-cuckoo-red focus:outline-none"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">Number of Persons</label>
          <div className="relative">
            <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
            <input 
              type="number" 
              min="1"
              value={persons}
              onChange={(e) => setPersons(e.target.value)}
              className="bg-gray-900 border border-gray-700 text-white pl-10 pr-4 py-2 rounded-lg focus:border-cuckoo-red focus:outline-none w-32"
            />
          </div>
        </div>
        <button 
          onClick={checkAvailability}
          disabled={loading}
          className="btn-primary"
        >
          {loading ? 'Checking...' : 'Refresh Availability'}
        </button>
      </div>

      {error && (
        <div className="bg-red-900/20 border border-red-800 text-red-400 p-4 rounded-lg mb-8 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      {data && (
        <div className="space-y-8">
          {/* Active Trips */}
          <section>
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <MapPin className="text-cuckoo-red" />
              Existing Trips on {formatDate(date)}
            </h2>
            {data.active_trips.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.active_trips.map(trip => (
                  <div 
                    key={trip.id} 
                    onClick={() => handleItemClick('trip', trip)}
                    className="bg-gray-800 p-4 rounded-lg border border-gray-700 cursor-pointer hover:border-cuckoo-red transition-colors"
                  >
                    <div className="font-bold text-white mb-1">{trip.trip_name}</div>
                    <div className="text-sm text-cuckoo-red mb-2">{trip.package_name}</div>
                    <div className="text-xs text-gray-400">
                      {formatDate(trip.start_date)} - {formatDate(trip.end_date)}
                    </div>
                    <div className="mt-2 inline-block px-2 py-1 rounded text-xs font-bold uppercase bg-blue-900/30 text-blue-400 border border-blue-800">
                      {trip.status}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-green-900/10 border border-green-900/30 text-green-400 p-4 rounded-lg flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                No trips planned for this date.
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Vehicles */}
            <section>
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Car className="text-blue-400" />
                Available Vehicles
              </h2>
              <div className="space-y-3">
                {data.vehicles.map(vehicle => {
                  const isCapacitySufficient = vehicle.seating_capacity >= parseInt(persons)
                  const isAvailable = vehicle.is_available
                  return (
                    <div 
                      key={vehicle.id} 
                      className={`p-4 rounded-lg border transition-colors ${
                        !isAvailable 
                          ? 'bg-red-900/10 border-red-900/30 opacity-75' 
                          : isCapacitySufficient 
                            ? 'bg-gray-800 border-gray-700' 
                            : 'bg-gray-800/50 border-gray-700/50 opacity-60'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className="font-bold text-white">{vehicle.vehicle_number}</div>
                        <div className={`text-xs px-2 py-1 rounded ${
                          !isAvailable 
                            ? 'bg-red-900/30 text-red-400'
                            : isCapacitySufficient 
                              ? 'bg-green-900/30 text-green-400' 
                              : 'bg-yellow-900/30 text-yellow-400'
                        }`}>
                          {!isAvailable ? 'Busy' : `${vehicle.seating_capacity} Seats`}
                        </div>
                      </div>
                      <div className="text-sm text-gray-400">{vehicle.vehicle_type} • {vehicle.fuel_type}</div>
                      <div className="text-xs text-gray-500 mt-1">Owner: {vehicle.owner_name}</div>
                    </div>
                  )
                })}
              </div>
            </section>

            {/* Drivers */}
            <section>
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <UserIcon className="text-yellow-400" />
                Available Drivers
              </h2>
              <div className="space-y-3">
                {data.drivers.map(driver => (
                  <div 
                    key={driver.id} 
                    onClick={() => handleItemClick('driver', driver)}
                    className={`p-4 rounded-lg border cursor-pointer hover:border-yellow-400/50 transition-colors ${
                      driver.is_available 
                        ? 'bg-gray-800 border-gray-700' 
                        : 'bg-red-900/10 border-red-900/30 opacity-75'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="font-bold text-white">{driver.name}</div>
                      {!driver.is_available && (
                        <span className="text-xs bg-red-900/30 text-red-400 px-2 py-1 rounded">Busy</span>
                      )}
                    </div>
                    <div className="text-sm text-gray-400">{driver.phone}</div>
                    <div className="text-xs text-gray-500 mt-1">Lic: {driver.license_number}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Co-Drivers */}
            <section>
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <UserIcon className="text-purple-400" />
                Available Co-Drivers
              </h2>
              <div className="space-y-3">
                {data.acting_drivers.map(ad => (
                  <div 
                    key={ad.id} 
                    onClick={() => handleItemClick('acting_driver', ad)}
                    className={`p-4 rounded-lg border cursor-pointer hover:border-purple-400/50 transition-colors ${
                      ad.is_available 
                        ? 'bg-gray-800 border-gray-700' 
                        : 'bg-red-900/10 border-red-900/30 opacity-75'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="font-bold text-white">{ad.name}</div>
                      {!ad.is_available && (
                        <span className="text-xs bg-red-900/30 text-red-400 px-2 py-1 rounded">Busy</span>
                      )}
                    </div>
                    <div className="text-sm text-gray-400">{ad.phone}</div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* Details Modal */}
      <Modal 
        isOpen={!!selectedItem} 
        onClose={() => setSelectedItem(null)}
        title={selectedItem ? (
          selectedItem.type === 'trip' ? 'Trip Details' : 
          selectedItem.type === 'driver' ? 'Driver Profile' : 'Co-Driver Profile'
        ) : ''}
      >
        {selectedItem && (detailsLoading ? (
          <div className="text-center py-8 text-gray-400">Loading details...</div>
        ) : itemDetails ? (
          <div className="space-y-6">
            {/* Header Info */}
            <div className="flex items-center gap-4 pb-6 border-b border-gray-700">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold ${
                selectedItem.type === 'trip' ? 'bg-blue-900/30 text-blue-400' :
                selectedItem.type === 'driver' ? 'bg-yellow-900/30 text-yellow-400' :
                'bg-purple-900/30 text-purple-400'
              }`}>
                {selectedItem.type === 'trip' ? <MapPin /> : <UserIcon />}
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">
                  {selectedItem.type === 'trip' ? itemDetails.trip_name : itemDetails.name || selectedItem.name}
                </h3>
                <p className="text-gray-400">
                  {selectedItem.type === 'trip' ? itemDetails.package_name : (itemDetails.phone || selectedItem.phone)}
                </p>
                {(selectedItem.type === 'driver' || selectedItem.type === 'acting_driver') && (
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-xs bg-green-900/30 text-green-400 px-2 py-1 rounded flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      {itemDetails.completed_count} Completed Trips
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Trip List for Drivers */}
            {(selectedItem.type === 'driver' || selectedItem.type === 'acting_driver') && (
              <div className="space-y-6">
                {/* Upcoming Trips */}
                <div>
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4" /> Upcoming & Ongoing
                  </h4>
                  {itemDetails.upcoming_trips?.length > 0 ? (
                    <div className="space-y-2">
                      {itemDetails.upcoming_trips.map(trip => (
                        <div key={trip.id} className="bg-gray-900 p-3 rounded border border-gray-700">
                          <div className="flex justify-between">
                            <span className="text-white font-medium">{trip.trip_name}</span>
                            <span className="text-xs bg-blue-900/30 text-blue-400 px-2 py-0.5 rounded">{trip.status}</span>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {formatDate(trip.start_date)} - {formatDate(trip.end_date)}
                          </div>
                        </div>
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
                  {itemDetails.completed_trips?.length > 0 ? (
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                      {itemDetails.completed_trips.map(trip => (
                        <div key={trip.id} className="bg-gray-900 p-3 rounded border border-gray-700 opacity-75">
                          <div className="flex justify-between">
                            <span className="text-gray-300 font-medium">{trip.trip_name}</span>
                            <span className="text-xs text-green-500">{formatDate(trip.end_date)}</span>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {trip.package_name}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm italic">No completed trips yet.</p>
                  )}
                </div>
              </div>
            )}

            {/* Trip Details View */}
            {selectedItem.type === 'trip' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-900 p-3 rounded border border-gray-700">
                    <div className="text-xs text-gray-500 uppercase">Start Date</div>
                    <div className="text-white">{formatDate(itemDetails.start_date)}</div>
                  </div>
                  <div className="bg-gray-900 p-3 rounded border border-gray-700">
                    <div className="text-xs text-gray-500 uppercase">End Date</div>
                    <div className="text-white">{formatDate(itemDetails.end_date)}</div>
                  </div>
                </div>
                <div className="bg-gray-900 p-3 rounded border border-gray-700">
                  <div className="text-xs text-gray-500 uppercase mb-1">Status</div>
                  <div className="text-white capitalize">{itemDetails.status}</div>
                </div>
              </div>
            )}
          </div>
        ) : null)}
      </Modal>
    </div>
  )
}