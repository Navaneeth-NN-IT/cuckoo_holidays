import React, { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, Users, Calculator, Fuel, MapPin, ChevronDown, ChevronUp, Car, Utensils, Hotel, Calendar, Edit, Save, X, Ticket, CheckCircle } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/dateUtils';

const Section = ({ title, icon: Icon, children, defaultOpen = true, action = null }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-lg overflow-hidden mb-4 sm:mb-6">
      <div className="w-full flex items-center justify-between p-3 sm:p-4 md:p-6 bg-gray-800/80 hover:bg-gray-800 transition">
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="flex-1 flex items-center gap-2 text-left"
        >
          <h3 className="text-sm sm:text-lg font-semibold text-white flex items-center gap-2">
            {Icon && <Icon className="h-4 w-4 sm:h-5 sm:w-5 text-cuckoo-red" />}
            {title}
          </h3>
          {isOpen ? <ChevronUp className="text-gray-400 h-4 w-4" /> : <ChevronDown className="text-gray-400 h-4 w-4" />}
        </button>
        {action && <div className="ml-2 sm:ml-4">{action}</div>}
      </div>
      {isOpen && <div className="p-3 sm:p-4 md:p-6 border-t border-gray-700">{children}</div>}
    </div>
  );
};

const TripSummary = ({ tripId, showCosts = true }) => {
  const { error: toastError } = useToast();
  const [summary, setSummary] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [places, setPlaces] = useState([]);
  const [accommodation, setAccommodation] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Payment editing state
  const [isEditingPayment, setIsEditingPayment] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    total_package_cost: '',
    amount_received: ''
  });

  useEffect(() => {
    fetchTripSummary();
    fetchParticipants();
    // Fallback fetches in case summary response lacks these collections
    fetchPlacesFallback();
    fetchAccommodationFallback();
  }, [tripId]);

  const fetchParticipants = async () => {
    try {
      const response = await fetch(`/api/trips/${tripId}/participants`);
      const result = await response.json();
      if (result.success) {
        setParticipants(result.data);
      }
    } catch (error) {
      console.error('Error fetching participants:', error);
    }
  };

  const fetchTripSummary = async () => {
    try {
      const response = await fetch(`/api/trips/${tripId}/expenses/summary`);
      const result = await response.json();
      if (result.success) {
        setSummary(result.data);
        // Use data from summary when present
        if (Array.isArray(result.data?.places)) setPlaces(result.data.places);
        if (Array.isArray(result.data?.accommodation_details)) setAccommodation(result.data.accommodation_details);
      } else {
        console.error('API Error:', result.error);
        setSummary(null);
      }
    } catch (error) {
      console.error('Error fetching trip summary:', error);
      setSummary(null);
    } finally {
      setLoading(false);
    }
  };

  // Fallback fetch for places if summary did not include them
  const fetchPlacesFallback = async () => {
    try {
      const response = await fetch(`/api/trips/${tripId}/places`);
      const result = await response.json();
      if (result.success && Array.isArray(result.data) && result.data.length > 0) {
        setPlaces(result.data);
      }
    } catch (error) {
      console.error('Error fetching places fallback:', error);
    }
  };

  // Fallback fetch for accommodation if summary did not include them
  const fetchAccommodationFallback = async () => {
    try {
      const response = await fetch(`/api/trips/${tripId}/accommodation`);
      const result = await response.json();
      if (result.success && Array.isArray(result.data) && result.data.length > 0) {
        setAccommodation(result.data);
      }
    } catch (error) {
      console.error('Error fetching accommodation fallback:', error);
    }
  };

  const handleEditPayment = () => {
    setPaymentForm({
      total_package_cost: summary.total_package_cost || 0,
      amount_received: summary.amount_received || 0
    });
    setIsEditingPayment(true);
  };

  const handleSavePayment = async () => {
    try {
      const response = await fetch(`/api/trips/${tripId}/payments`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(paymentForm)
      });
      
      const result = await response.json();
      if (result.success) {
        setIsEditingPayment(false);
        fetchTripSummary(); // Refresh data
      } else {
        toastError('Failed to update payment details: ' + (result.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error updating payment:', error);
      toastError('Error updating payment details');
    }
  };

  if (loading) return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
      <div className="text-white">Loading trip summary...</div>
    </div>
  );
  
  if (!summary) return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
      <div className="text-white">No summary data available</div>
    </div>
  );

  const formatCurrency = (amount) => {
    const num = parseFloat(amount || 0);
    return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  };

  return (
    <div className="space-y-6">
      {/* Financial Overview */}
      {showCosts && (
      <Section title="Financial Overview" icon={DollarSign} defaultOpen={true}>
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 mb-4 sm:mb-6">
          <div className="text-center p-2 sm:p-4 bg-green-900/30 border border-green-800 rounded-lg">
            <div className="text-lg sm:text-2xl font-bold text-green-400 break-words">{formatCurrency(summary.total_package_cost)}</div>
            <div className="text-xs sm:text-sm text-gray-400">Revenue</div>
          </div>
          
          <div className="text-center p-2 sm:p-4 bg-red-900/30 border border-red-800 rounded-lg">
            <div className="text-lg sm:text-2xl font-bold text-red-400 break-words">{formatCurrency(summary.total_expense)}</div>
            <div className="text-xs sm:text-sm text-gray-400">Expenses</div>
          </div>
          
          <div className={`text-center p-2 sm:p-4 border rounded-lg ${
            summary.profit >= 0 ? 'bg-blue-900/30 border-blue-800' : 'bg-red-900/30 border-red-800'
          }`}>
            <div className={`text-lg sm:text-2xl font-bold break-words ${summary.profit >= 0 ? 'text-blue-400' : 'text-red-400'}`}>
              {formatCurrency(summary.profit)}
            </div>
            <div className="text-xs sm:text-sm text-gray-400">Profit</div>
          </div>
          
          <div className="text-center p-2 sm:p-4 bg-purple-900/30 border border-purple-800 rounded-lg">
            <div className="text-lg sm:text-2xl font-bold text-purple-400 break-words">{summary.profit_margin}%</div>
            <div className="text-xs sm:text-sm text-gray-400">Margin</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          <div className="p-2 sm:p-3 bg-gray-700/50 rounded-lg">
            <div className="text-xs text-gray-400">Per Person</div>
            <div className="text-sm sm:font-semibold text-white break-words">{formatCurrency(summary.cost_per_person)}</div>
          </div>
          <div className="p-2 sm:p-3 bg-gray-700/50 rounded-lg">
            <div className="text-xs text-gray-400">Expense/Person</div>
            <div className="text-sm sm:font-semibold text-white break-words">{formatCurrency(summary.expense_per_person)}</div>
          </div>
          <div className="p-2 sm:p-3 bg-gray-700/50 rounded-lg">
            <div className="text-xs text-gray-400">Group</div>
            <div className="text-sm sm:font-semibold text-white">{summary.group_size}</div>
          </div>
        </div>
      </Section>
      )}

      {/* Expense Breakdown */}
      {showCosts && (
      <Section title="Expense Breakdown" icon={Calculator} defaultOpen={true}>
        {/* Info about expense sources */}
        <div className="p-2 sm:p-3 bg-blue-900/20 border border-blue-800 rounded-lg mb-3 sm:mb-4">
          <p className="text-blue-300 text-[10px] sm:text-xs">
            <strong>ℹ️</strong> Costs from Transport, Hotels, Food, Activities, Entry Tickets. Tickets "pay separately" not included.
          </p>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-2 sm:gap-4">
          <div className="p-2 sm:p-4 bg-gray-700/50 rounded-lg">
            <div className="text-xs text-gray-400 mb-0.5 sm:mb-1">Hotel</div>
            <div className="text-sm sm:text-lg font-semibold text-white break-words">{formatCurrency(summary.hotel_cost)}</div>
          </div>
          
          <div className="p-2 sm:p-4 bg-gray-700/50 rounded-lg">
            <div className="text-xs text-gray-400 mb-0.5 sm:mb-1">Food</div>
            <div className="text-sm sm:text-lg font-semibold text-white break-words">{formatCurrency(summary.food_cost)}</div>
          </div>
          
          <div className="p-2 sm:p-4 bg-gray-700/50 rounded-lg">
            <div className="text-xs text-gray-400 mb-0.5 sm:mb-1">Tickets</div>
            <div className="text-sm sm:text-lg font-semibold text-white break-words">{formatCurrency(summary.entry_ticket_cost)}</div>
          </div>
          
          <div className="p-2 sm:p-4 bg-gray-700/50 rounded-lg">
            <div className="text-xs text-gray-400 mb-0.5 sm:mb-1">Misc</div>
            <div className="text-sm sm:text-lg font-semibold text-white break-words">{formatCurrency(summary.misc_cost)}</div>
          </div>
        </div>
      </Section>
      )}

      {/* Transport & Logistics */}
      {(summary.vehicle_number || summary.total_km || 
        (summary.toll_fee || 0) > 0 ||
        (summary.permit_charges || 0) > 0 ||
        (summary.interstate_tax || 0) > 0 ||
        (summary.acting_driver_allowance || 0) > 0 ||
        (summary.parking_charges || 0) > 0 ||
        (summary.police_checkpost_fee || 0) > 0 ||
        (summary.misc_cost || 0) > 0 ||
        (summary.fuel_cost || 0) > 0 ||
        summary.driver_name || 
        summary.acting_driver_name
      ) && (
        <Section title="Transport & Logistics" icon={Fuel} defaultOpen={false}>
          {/* Vehicle & Driver Details */}
          {(summary.vehicle_number || summary.driver_name || summary.acting_driver_name) && (
            <div className="mb-6 p-4 bg-gray-700/30 rounded-lg border border-gray-600">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-semibold text-gray-400 mb-2">Vehicle Details</h4>
                  {summary.vehicle_number ? (
                    <div className="space-y-1">
                      <div className="text-white">
                        <span className="font-semibold">{summary.vehicle_number}</span>
                        {summary.vehicle_type && <span className="text-gray-400 ml-2">({summary.vehicle_type})</span>}
                      </div>
                      {summary.seating_capacity && (
                        <div className="text-sm text-gray-300">Capacity: {summary.seating_capacity} seats</div>
                      )}
                      {summary.fuel_type && (
                        <div className="text-sm text-gray-300">Fuel Type: {summary.fuel_type}</div>
                      )}
                      {summary.vehicle_owner_name && (
                        <div className="text-sm text-gray-300">
                          Owner: {summary.vehicle_owner_name}
                          {summary.owner_type && (
                            <span className={`ml-2 px-2 py-0.5 rounded text-xs ${
                              summary.owner_type === 'company' ? 'bg-blue-900/30 text-blue-400' : 'bg-purple-900/30 text-purple-400'
                            }`}>
                              {summary.owner_type}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-sm text-gray-500 italic">No vehicle details available</div>
                  )}
                </div>
                
                <div>
                  {summary.driver_name && (
                    <div className="mb-4">
                      <h4 className="text-sm font-semibold text-gray-400 mb-2">Driver Details</h4>
                      <div className="space-y-1">
                        <div className="text-white font-semibold">{summary.driver_name}</div>
                        {summary.driver_phone && (
                          <div className="text-sm text-gray-300">Phone: {summary.driver_phone}</div>
                        )}
                        {summary.license_number && (
                          <div className="text-sm text-gray-300">License: {summary.license_number}</div>
                        )}
                        {showCosts && (summary.driver_allowance || 0) > 0 && (
                          <div className="text-sm text-green-400 mt-1">
                            Allowance: {formatCurrency(summary.driver_allowance)}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {summary.acting_driver_name && (
                    <div>
                      <h4 className="text-sm font-semibold text-gray-400 mb-2">Acting Driver Details</h4>
                      <div className="space-y-1">
                        <div className="text-white font-semibold">{summary.acting_driver_name}</div>
                        {summary.acting_driver_phone && (
                          <div className="text-sm text-gray-300">Phone: {summary.acting_driver_phone}</div>
                        )}
                        {showCosts && (summary.acting_driver_allowance || 0) > 0 && (
                          <div className="text-sm text-green-400 mt-1">
                            Allowance: {formatCurrency(summary.acting_driver_allowance)}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {/* KM & Fuel Metrics */}
          {(summary.total_km || (summary.fuel_cost || 0) > 0) && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 mb-4 sm:mb-6">
              <div className="p-2 sm:p-4 bg-gray-700/50 rounded-lg text-center">
                <div className="text-lg sm:text-2xl font-bold text-blue-400">{summary.total_km}</div>
                <div className="text-xs sm:text-sm text-gray-400">Total KM</div>
                {(summary.start_km && summary.end_km) && (
                  <div className="text-[10px] sm:text-xs text-gray-500 mt-1">{summary.start_km} → {summary.end_km}</div>
                )}
              </div>
              
              {showCosts && (
              <div className="p-2 sm:p-4 bg-gray-700/50 rounded-lg text-center">
                <div className="text-lg sm:text-2xl font-bold text-green-400">{summary.mileage || 'N/A'}</div>
                <div className="text-xs sm:text-sm text-gray-400">Mileage</div>
              </div>
              )}
              
              {showCosts && (
              <div className="p-2 sm:p-4 bg-gray-700/50 rounded-lg text-center">
                <div className="text-lg sm:text-2xl font-bold text-orange-400">{summary.fuel_litres || 0}</div>
                <div className="text-xs sm:text-sm text-gray-400">Litres</div>
                {showCosts && (
                <div className="mt-1 sm:mt-2 pt-1 sm:pt-2 border-t border-gray-600">
                  <div className="text-sm sm:text-lg font-bold text-orange-400">{formatCurrency(summary.fuel_cost || 0)}</div>
                </div>
                )}
              </div>
              )}
              
              {showCosts && (
              <div className="p-2 sm:p-4 bg-gray-700/50 rounded-lg text-center">
                <div className="text-lg sm:text-2xl font-bold text-purple-400">{formatCurrency(summary.rent_cost || 0)}</div>
                <div className="text-xs sm:text-sm text-gray-400">Rent</div>
              </div>
              )}
            </div>
          )}

          {/* Other Expenses */}
          {showCosts && (
            (summary.toll_fee || 0) > 0 ||
            (summary.permit_charges || 0) > 0 ||
            (summary.interstate_tax || 0) > 0 ||
            (summary.acting_driver_allowance || 0) > 0 ||
            (summary.parking_charges || 0) > 0 ||
            (summary.police_checkpost_fee || 0) > 0 ||
            (summary.misc_cost || 0) > 0
          ) && (
            <div>
              <h4 className="text-sm font-semibold text-gray-400 mb-3">Other Transport & Misc Expenses</h4>
              <div className="space-y-2">
                {(summary.toll_fee || 0) > 0 && (
                  <div className="flex justify-between items-center p-3 bg-gray-700/30 rounded border border-gray-700">
                    <span className="text-gray-300 mr-2">Toll Fee</span>
                    <span className="text-white font-medium whitespace-nowrap">{formatCurrency(summary.toll_fee)}</span>
                  </div>
                )}
                {(summary.permit_charges || 0) > 0 && (
                  <div className="flex justify-between items-center p-3 bg-gray-700/30 rounded border border-gray-700">
                    <span className="text-gray-300 mr-2">Permit Charges</span>
                    <span className="text-white font-medium whitespace-nowrap">{formatCurrency(summary.permit_charges)}</span>
                  </div>
                )}
                {(summary.interstate_tax || 0) > 0 && (
                  <div className="flex justify-between items-center p-3 bg-gray-700/30 rounded border border-gray-700">
                    <span className="text-gray-300 mr-2">Interstate Tax</span>
                    <span className="text-white font-medium whitespace-nowrap">{formatCurrency(summary.interstate_tax)}</span>
                  </div>
                )}
                {(summary.parking_charges || 0) > 0 && (
                  <div className="flex justify-between items-center p-3 bg-gray-700/30 rounded border border-gray-700">
                    <span className="text-gray-300 mr-2">Parking Charges</span>
                    <span className="text-white font-medium whitespace-nowrap">{formatCurrency(summary.parking_charges)}</span>
                  </div>
                )}
                {(summary.police_checkpost_fee || 0) > 0 && (
                  <div className="flex justify-between items-center p-3 bg-gray-700/30 rounded border border-gray-700">
                    <span className="text-gray-300 mr-2">Police Checkpost Fee</span>
                    <span className="text-white font-medium whitespace-nowrap">{formatCurrency(summary.police_checkpost_fee)}</span>
                  </div>
                )}
                {(summary.misc_cost || 0) > 0 && (
                  <div className="flex justify-between items-center p-3 bg-gray-700/30 rounded border border-gray-700">
                    <span className="text-gray-300 mr-2">Miscellaneous</span>
                    <span className="text-white font-medium whitespace-nowrap">{formatCurrency(summary.misc_cost)}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </Section>
      )}

      {/* Itinerary & Activities */}
      {((places && places.length > 0) || (summary?.activities_details && summary.activities_details.length > 0)) && (
        <Section title="Itinerary & Activities" icon={MapPin} defaultOpen={false}>
          {/* Places Visited */}
          {(places && places.length > 0) && (
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-400 mb-3">Places Visited</h4>
              <div className="space-y-3">
                {places.map((place, index) => (
                  <div key={index} className="p-3 bg-gray-700/50 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div className="flex-1 min-w-0 mr-2">
                        <div className="font-medium text-white break-words">{place.place_name}</div>
                        <div className="text-sm text-gray-400">Day {place.day_number}</div>
                        {place.entry_ticket_required ? (
                          place.ticket_included_in_package ? (
                            <div className="text-xs text-blue-400 mt-1 bg-blue-900/30 px-2 py-1 rounded inline-flex items-center gap-1">
                              <CheckCircle className="w-3 h-3" /> Ticket Included (₹{place.entry_ticket_cost || 0})
                            </div>
                          ) : (
                            <div className="text-xs text-yellow-400 mt-1 bg-yellow-900/30 px-2 py-1 rounded inline-flex items-center gap-1">
                              <Ticket className="w-3 h-3" /> Members Pay Separately
                            </div>
                          )
                        ) : (
                          <div className="text-xs text-green-400 mt-1 bg-green-900/30 px-2 py-1 rounded inline-flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" /> Free Entry
                          </div>
                        )}
                      </div>
                      {showCosts && place.ticket_included_in_package && place.entry_ticket_cost > 0 && (
                        <div className="text-right whitespace-nowrap">
                          <div className="text-white font-semibold">{formatCurrency(place.entry_ticket_cost)}</div>
                        </div>
                      )}
                    </div>
                    {place.notes && (
                      <div className="text-sm text-gray-400 mt-2">{place.notes}</div>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-4 p-3 bg-blue-900/20 border border-blue-800 rounded-lg">
                <p className="text-blue-300 text-sm">
                  <strong>ℹ️ Note:</strong> Entry tickets marked as "included" are part of trip expenses. Tickets marked "members pay separately" are not included in the trip cost.
                </p>
              </div>
            </div>
          )}

          {/* Activities */}
          {summary?.activities_details && summary.activities_details.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-gray-400 mb-3">Activities</h4>
              <div className="space-y-3">
                {summary.activities_details.map((activity, index) => (
                  <div key={index} className="p-3 bg-gray-700/50 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div className="flex-1 min-w-0 mr-2">
                        <div className="font-medium text-white break-words">{activity.activity_name}</div>
                        <div className="text-sm text-gray-400">
                          Day {activity.day_number}
                          {activity.location && ` • ${activity.location}`}
                          {activity.start_time && ` • ${activity.start_time}`}
                          {activity.end_time && ` - ${activity.end_time}`}
                        </div>
                      </div>
                      {showCosts && activity.cost !== undefined && (
                        <div className="text-white font-semibold whitespace-nowrap">{formatCurrency(activity.cost)}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {showCosts && (
              <div className="mt-4 p-3 bg-blue-900/20 border border-blue-800 rounded-lg">
                <p className="text-blue-300 text-sm">
                  <strong>ℹ️ Note:</strong> Activity costs are entered in the Itinerary tab for each activity.
                </p>
              </div>
              )}
            </div>
          )}
        </Section>
      )}

      {/* Accommodation & Food */}
      {((accommodation && accommodation.length > 0) || (summary?.food_plan_details && summary.food_plan_details.length > 0)) && (
        <Section title="Accommodation & Food" icon={Hotel} defaultOpen={false}>
          {/* Accommodation Details */}
          {(accommodation && accommodation.length > 0) && (
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-400 mb-3">Accommodation</h4>
              <div className="space-y-3">
                {accommodation.map((hotel, index) => (
                  <div key={index} className="p-3 bg-gray-700/50 rounded-lg">
                    <div className="font-medium text-white break-words">{hotel.hotel_name}</div>
                    <div className="text-sm text-gray-300 mt-1">
                      {hotel.room_type && <div>Room: {hotel.room_type}</div>}
                      <div>Rooms: {hotel.rooms_count}</div>
                      {hotel.check_in && (
                        <div>Stay: {formatDate(hotel.check_in)} - {formatDate(hotel.check_out)}</div>
                      )}
                      {showCosts && hotel.charge_amount !== undefined && (
                        <div className="text-white">Charge: {formatCurrency(hotel.charge_amount)}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {showCosts && (
              <div className="mt-4 p-3 bg-blue-900/20 border border-blue-800 rounded-lg">
                <p className="text-blue-300 text-sm">
                  <strong>ℹ️ Note:</strong> Hotel costs are entered in the Hotels tab for each accommodation.
                </p>
              </div>
              )}
            </div>
          )}

          {/* Food Expenses (from Food Plans) */}
          {summary?.food_plan_details && summary.food_plan_details.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-gray-400 mb-3">Food Expenses</h4>
              
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-700/50 border-b border-gray-600">
                      <th className="text-left p-3">Day</th>
                      <th className="text-left p-3">Meal</th>
                      <th className="text-left p-3">Description</th>
                      <th className="text-left p-3">Veg / Non-veg</th>
                      {showCosts && <th className="text-left p-3">Amount</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {summary.food_plan_details.map((fp) => (
                      <tr key={fp.food_plan_id} className="border-b border-gray-700">
                        <td className="p-3 text-white">{fp.day_number}</td>
                        <td className="p-3 text-white capitalize">{fp.meal_type}</td>
                        <td className="p-3 text-gray-300">
                          <div className="text-white">{fp.meal_description || '-'}</div>
                          <div className="text-xs text-gray-500">
                            {fp.location ? `Location: ${fp.location}` : ''}
                            {fp.time ? `${fp.location ? ' • ' : ''}Time: ${fp.time}` : ''}
                          </div>
                        </td>
                        <td className="p-3 text-gray-300">{fp.veg_count} / {fp.nonveg_count}</td>
                        {showCosts && <td className="p-3 text-white font-semibold">{formatCurrency(fp.expense_amount)}</td>}
                      </tr>
                    ))}
                  </tbody>
                  {showCosts && (
                  <tfoot>
                    <tr>
                      <td className="p-3 text-right text-gray-400" colSpan={4}>Total</td>
                      <td className="p-3 text-white font-bold">{formatCurrency(summary.food_cost || 0)}</td>
                    </tr>
                  </tfoot>
                  )}
                </table>
              </div>

              {/* Mobile List */}
              <div className="md:hidden space-y-3">
                {summary.food_plan_details.map((fp) => (
                  <div key={fp.food_plan_id} className="bg-gray-700/50 p-3 rounded-lg border border-gray-600">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1 min-w-0 mr-2">
                        <span className="text-xs bg-gray-600 text-white px-2 py-1 rounded mr-2 inline-block mb-1">Day {fp.day_number}</span>
                        <span className="text-white font-medium capitalize break-words">{fp.meal_type}</span>
                      </div>
                      {showCosts && <div className="text-white font-semibold whitespace-nowrap">{formatCurrency(fp.expense_amount)}</div>}
                    </div>
                    <div className="text-sm text-gray-300 mb-1">{fp.meal_description || '-'}</div>
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>{fp.veg_count} Veg / {fp.nonveg_count} Non-veg</span>
                      {fp.location && <span>{fp.location}</span>}
                    </div>
                  </div>
                ))}
                {showCosts && (
                <div className="mt-3 pt-3 border-t border-gray-600 flex justify-between items-center">
                  <span className="text-gray-400">Total</span>
                  <span className="text-white font-bold">{formatCurrency(summary.food_cost || 0)}</span>
                </div>
                )}
              </div>
            </div>
          )}
        </Section>
      )}

      {/* Participants */}
      {participants.length > 0 && (
        <Section title="Participants" icon={Users} defaultOpen={false}>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-700/50 border-b border-gray-600">
                  <th className="text-left p-3">Name</th>
                  <th className="text-left p-3">Contact</th>
                  <th className="text-left p-3">Role</th>
                  <th className="text-left p-3">Joined</th>
                </tr>
              </thead>
              <tbody>
                {participants.map((participant) => (
                  <tr key={participant.id} className="border-b border-gray-700">
                    <td className="p-3">
                      <div className="font-medium text-white">{participant.name}</div>
                    </td>
                    <td className="p-3 text-gray-300">
                      <div className="text-sm">{participant.phone}</div>
                      {participant.email && <div className="text-xs text-gray-400">{participant.email}</div>}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        participant.role_in_trip === 'leader'
                          ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-800'
                          : 'bg-gray-800 text-gray-400 border border-gray-700'
                      }`}>
                        {participant.role_in_trip}
                      </span>
                    </td>
                    <td className="p-3 text-gray-400 text-sm">
                      {formatDate(participant.joined_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile List */}
          <div className="md:hidden space-y-3">
            {participants.map((participant) => (
              <div key={participant.id} className="bg-gray-700/50 p-3 rounded-lg border border-gray-600">
                <div className="flex justify-between items-start mb-2">
                  <div className="font-medium text-white break-words mr-2">{participant.name}</div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    participant.role_in_trip === 'leader'
                      ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-800'
                      : 'bg-gray-800 text-gray-400 border border-gray-700'
                  }`}>
                    {participant.role_in_trip}
                  </span>
                </div>
                <div className="text-sm text-gray-300">{participant.phone}</div>
                {participant.email && <div className="text-xs text-gray-400">{participant.email}</div>}
                <div className="text-xs text-gray-500 mt-2 pt-2 border-t border-gray-600">
                  Joined: {formatDate(participant.joined_at)}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Payment Collection Status */}
      {showCosts && (
      <Section 
        title="Payment Collection Status" 
        icon={TrendingUp} 
        defaultOpen={false}
        action={
          !isEditingPayment ? (
            <button 
              onClick={(e) => { e.stopPropagation(); handleEditPayment(); }}
              className="p-1 hover:bg-gray-700 rounded text-blue-400 transition"
              title="Edit Payment Details"
            >
              <Edit className="h-4 w-4" />
            </button>
          ) : null
        }
      >
        {isEditingPayment ? (
          <div className="bg-gray-700/30 p-4 rounded-lg border border-gray-600">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Total Package Cost</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-gray-500">₹</span>
                  <input
                    type="number"
                    value={paymentForm.total_package_cost}
                    onChange={(e) => setPaymentForm({...paymentForm, total_package_cost: e.target.value})}
                    className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-2 pl-7 text-white focus:outline-none focus:border-blue-500"
                    placeholder="0"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Amount Received</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-gray-500">₹</span>
                  <input
                    type="number"
                    value={paymentForm.amount_received}
                    onChange={(e) => setPaymentForm({...paymentForm, amount_received: e.target.value})}
                    className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-2 pl-7 text-white focus:outline-none focus:border-blue-500"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setIsEditingPayment(false)}
                className="px-3 py-1.5 bg-gray-600 hover:bg-gray-500 text-white rounded text-sm flex items-center gap-1"
              >
                <X className="h-3 w-3" /> Cancel
              </button>
              <button
                onClick={handleSavePayment}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded text-sm flex items-center gap-1"
              >
                <Save className="h-3 w-3" /> Save Changes
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div className="p-4 bg-green-900/30 border border-green-800 rounded-lg">
              <div className="text-sm text-gray-400 mb-1">Amount Received</div>
              <div className="text-xl font-bold text-green-400 break-words">{formatCurrency(summary.amount_received)}</div>
            </div>
            
            <div className="p-4 bg-red-900/30 border border-red-800 rounded-lg">
              <div className="text-sm text-gray-400 mb-1">Balance Amount</div>
              <div className="text-xl font-bold text-red-400 break-words">{formatCurrency(summary.balance_amount)}</div>
            </div>
            
            <div className="p-4 bg-blue-900/30 border border-blue-800 rounded-lg">
              <div className="text-sm text-gray-400 mb-1">Collection Rate</div>
              <div className="text-xl font-bold text-blue-400">
                {summary.total_package_cost > 0 ? 
                  Math.round((summary.amount_received / summary.total_package_cost) * 100) : 0}%
              </div>
            </div>
          </div>
        )}
      </Section>
      )}
    </div>
  );
};

export default TripSummary;