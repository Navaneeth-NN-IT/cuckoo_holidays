import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Users, Plus, Trash2, Calendar, MapPin, CreditCard, Hotel, ClipboardList, Clock, Ticket, XCircle, ChevronDown, ChevronRight, Utensils, Car, Wallet, Image as ImageIcon, Loader2, Edit2, CheckCircle } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';
import { useAuth } from '../context/AuthContext';
import TransportTab from '../components/TransportTab';
import ExpenseTab from '../components/ExpenseTab';
import TripSummary from '../components/TripSummary';
import FoodPlanTab from '../components/FoodPlanTab';
import MemoriesTab from '../components/MemoriesTab';
import Modal from '../components/Modal';
import { formatDate } from '../utils/dateUtils';


export default function AdminTripDetails() {
  const { id } = useParams();
  const { success, error: showError } = useToast();
  const { confirm } = useConfirm();
  const { logout } = useAuth();
  const [trip, setTrip] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddUser, setShowAddUser] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedRole, setSelectedRole] = useState('member');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentData, setPaymentData] = useState({
    total_package_cost: '',
    amount_received: '',
    payment_status: 'pending'
  });
  const [activeTab, setActiveTab] = useState('participants');
  const [expandedItinerarySection, setExpandedItinerarySection] = useState(null); // 'places', 'activities', 'schedule'
  const [places, setPlaces] = useState([]);
  const [accommodation, setAccommodation] = useState([]);
  const [isPlaceModalOpen, setIsPlaceModalOpen] = useState(false);
  const [isAccommodationModalOpen, setIsAccommodationModalOpen] = useState(false);
  const [placeData, setPlaceData] = useState({ place_name: '', day_number: 1, entry_ticket_required: false, ticket_included_in_package: false, entry_ticket_cost: '', notes: '' });
  const [accommodationData, setAccommodationData] = useState({ hotel_name: '', room_type: '', rooms_count: 1, charge_amount: '', check_in: '', check_out: '', notes: '' });
  const [itinerary, setItinerary] = useState([]);
  const [showAddItinerary, setShowAddItinerary] = useState(false);
  const [itineraryData, setItineraryData] = useState({ day_number: 1, date: '', morning_plan: '', afternoon_plan: '', evening_plan: '', notes: '' });
  const [activities, setActivities] = useState([]);
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [activityData, setActivityData] = useState({ day_number: 1, time_slot: 'morning', activity_name: '', start_time: '', end_time: '', location: '', cost: '', notes: '' });
  const [tripMedia, setTripMedia] = useState([]);
  const [showAddReview, setShowAddReview] = useState(false);
  const [reviewData, setReviewData] = useState({ user_id: '', rating: 5, review: '' });
  const [reviews, setReviews] = useState([]);
  const [isInitializing, setIsInitializing] = useState(true);
  const [showCompletionWizard, setShowCompletionWizard] = useState(false);
  const [emptyFields, setEmptyFields] = useState([]);
  const [currentFieldIndex, setCurrentFieldIndex] = useState(0);
  const [pendingStatus, setPendingStatus] = useState(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isEditingCapacity, setIsEditingCapacity] = useState(false);
  const [newCapacity, setNewCapacity] = useState('');

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    
    // If changing to completed, check for empty fields first
    if (newStatus === 'completed') {
      const empty = await checkEmptyExpenseFields();
      if (empty.length > 0) {
        setEmptyFields(empty);
        setCurrentFieldIndex(0);
        setShowCompletionWizard(true);
        setPendingStatus(newStatus);
        // Reset the select to current status
        e.target.value = trip.status;
        return;
      }
    }
    
    // Proceed with status change
    await updateTripStatus(newStatus);
  };

  const handleUpdateCapacity = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ max_participants: newCapacity })
      });
      
      const data = await response.json();
      if (data.success) {
        setTrip({ ...trip, max_participants: newCapacity });
        setIsEditingCapacity(false);
        success('Capacity updated successfully');
      } else {
        setError(data.error || 'Failed to update capacity');
      }
    } catch (err) {
      setError('Error updating capacity: ' + err.message);
    }
  };

  const checkEmptyExpenseFields = async () => {
    const empty = [];
    
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      // Fetch expenses
      const expensesRes = await fetch(`/api/trips/${id}/expenses`, { headers });
      if (!expensesRes.ok) {
        console.error('Failed to fetch expenses');
        return empty;
      }
      const expensesData = await expensesRes.json();
      const expenses = expensesData.success ? (expensesData.data || {}) : {};

      // Fetch transport
      const transportRes = await fetch(`/api/trips/${id}/transport`, { headers });
      if (!transportRes.ok) {
        console.error('Failed to fetch transport');
        return empty;
      }
      const transportData = await transportRes.json();
      const transport = transportData.success ? (transportData.data || {}) : {};

      // Fetch places
      const placesRes = await fetch(`/api/trips/${id}/places`, { headers });
      const placesData = await placesRes.json();
      const places = placesData.success ? (placesData.data || []) : [];

      // Fetch accommodation
      const accommodationRes = await fetch(`/api/trips/${id}/accommodation`, { headers });
      const accommodationData = await accommodationRes.json();
      const accommodations = accommodationData.success ? (accommodationData.data || []) : [];

      // Fetch food plans
      const foodRes = await fetch(`/api/trips/${id}/food-plans`, { headers });
      const foodData = await foodRes.json();
      const foodPlans = foodData.success ? (foodData.data || []) : [];

      // Fetch activities
      const activitiesRes = await fetch(`/api/trips/${id}/activities`, { headers });
      const activitiesData = await activitiesRes.json();
      const activities = activitiesData.success ? (activitiesData.data || []) : [];

      // Check expense fields
      const expenseFields = [
        { key: 'driver_allowance', label: 'Driver Allowance', value: expenses.driver_allowance, category: 'expenses' },
        { key: 'misc_cost', label: 'Miscellaneous Cost', value: expenses.misc_cost, category: 'expenses' },
        { key: 'toll_fee', label: 'Toll Fee', value: expenses.toll_fee, category: 'expenses' },
        { key: 'permit_charges', label: 'Permit Charges', value: expenses.permit_charges, category: 'expenses' },
        { key: 'interstate_tax', label: 'Interstate Tax', value: expenses.interstate_tax, category: 'expenses' },
        { key: 'acting_driver_allowance', label: 'Acting Driver Allowance', value: expenses.acting_driver_allowance, category: 'expenses' },
        { key: 'parking_charges', label: 'Parking Charges', value: expenses.parking_charges, category: 'expenses' },
        { key: 'police_checkpost_fee', label: 'Police Checkpost Fee', value: expenses.police_checkpost_fee, category: 'expenses' }
      ];

      // Check transport fields
      if (transport) {
        if (!transport.fuel_litres || transport.fuel_litres === 0) {
          empty.push({ key: 'fuel_litres', label: 'Fuel Litres', value: transport.fuel_litres, category: 'transport' });
        }
        if (!transport.fuel_price_per_litre || transport.fuel_price_per_litre === 0) {
          empty.push({ key: 'fuel_price_per_litre', label: 'Fuel Price per Litre', value: transport.fuel_price_per_litre, category: 'transport' });
        }
        if (!transport.rent_cost || transport.rent_cost === 0) {
          empty.push({ key: 'rent_cost', label: 'Vehicle Rent Cost', value: transport.rent_cost, category: 'transport' });
        }
      }

      // Entry ticket costs are no longer tracked by admin - members pay separately at venues

      // Check accommodation for charges
      accommodations.forEach((hotel) => {
        const amt = hotel.charge_amount;
        const isEmpty = amt === undefined || amt === null || amt === '' || parseFloat(amt) === 0;
        if (isEmpty) {
          empty.push({ 
            key: `accommodation_${hotel.id}_charge`, 
            label: `Charge Amount for ${hotel.hotel_name}`, 
            value: amt || 0, 
            category: 'accommodation' 
          });
        }
      });

      // Check food plans for expense amounts
      foodPlans.forEach((plan) => {
        const amt = plan.expense_amount;
        const isEmpty = amt === undefined || amt === null || amt === '' || parseFloat(amt) === 0;
        if (isEmpty) {
          empty.push({ 
            key: `food_${plan.id}_expense`, 
            label: `Expense Amount for ${plan.meal_type} (Day ${plan.day_number})`, 
            value: amt || 0, 
            category: 'food' 
          });
        }
      });

      // Check activities for costs
      activities.forEach((activity) => {
        const amt = activity.cost;
        const isEmpty = amt === undefined || amt === null || amt === '' || parseFloat(amt) === 0;
        if (isEmpty) {
          empty.push({ 
            key: `activity_${activity.id}_cost`, 
            label: `Cost for ${activity.activity_name} (Day ${activity.day_number})`, 
            value: amt || 0, 
            category: 'activities' 
          });
        }
      });

            // Add empty expense fields
      expenseFields.forEach(field => {
        const isEmpty = !field.value || field.value === '' || field.value === 0 || field.value === '0' || 
                       parseFloat(field.value) === 0 || field.value === null;
        if (isEmpty) {
          empty.push(field);
        }
      });

      return empty;
    } catch (error) {
      console.error('Error checking empty fields:', error);
      return [];
    }
  };

  const updateTripStatus = async (newStatus) => {
    setIsUpdatingStatus(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/status`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      
      const data = await response.json();
      if (data.success) {
        setTrip({ ...trip, status: newStatus });
        setShowCompletionWizard(false);
        setPendingStatus(null);
        success(`Trip status updated to ${newStatus}`);
        
        // Check email status
        if (data.email_status) {
          if (data.email_status.failed > 0) {
            showError(`Status updated, but ${data.email_status.failed} emails failed to send. Check console for details.`);
            console.error('Email errors:', data.email_status.errors);
          } else if (data.email_status.sent > 0) {
            // Optional: show success toast for emails
          }
        }
      } else {
        setError(data.error || 'Failed to update status');
      }
    } catch (err) {
      setError('Error updating status: ' + err.message);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleWizardFieldUpdate = async (value) => {
    const field = emptyFields[currentFieldIndex];
    try {
      const token = localStorage.getItem('token');
      const headers = { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      };
      const numVal = value === '' ? 0 : parseFloat(value);
      
      if (field.category === 'expenses') {
        await fetch(`/api/trips/${id}/expenses`, {
          method: 'PUT',
          headers,
          body: JSON.stringify({ [field.key]: numVal })
        });
      } else if (field.category === 'transport') {
        const transportRes = await fetch(`/api/trips/${id}/transport`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const transportData = await transportRes.json();
        const transport = transportData.data || {};
        
        await fetch(`/api/trips/${id}/transport`, {
          method: transport.id ? 'PUT' : 'POST',
          headers,
          body: JSON.stringify({ ...transport, [field.key]: numVal })
        });
        // Refresh transport-related UI if present
      } else if (field.category === 'accommodation') {
        const hotelId = field.key.split('_')[1];
        await fetch(`/api/trips/${id}/accommodation/${hotelId}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify({ charge_amount: numVal })
        });
        // Refresh accommodation list
        if (typeof fetchAccommodation === 'function') {
          await fetchAccommodation();
        }
      } else if (field.category === 'food') {
        const foodId = field.key.split('_')[1];
        await fetch(`/api/trips/${id}/food-plans/${foodId}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify({ expense_amount: numVal })
        });
        // Food plans are managed inside FoodPlanTab; UI will reflect on next open
      } else if (field.category === 'activities') {
        const activityId = field.key.split('_')[1];
        await fetch(`/api/trips/${id}/activities/${activityId}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify({ cost: numVal })
        });
        // Refresh activities list
        if (typeof fetchActivities === 'function') {
          await fetchActivities();
        }
      }
      success('Field updated successfully');
    } catch (error) {
      console.error('Error updating field:', error);
    }
  };

  const handleWizardNext = async () => {
    if (currentFieldIndex < emptyFields.length - 1) {
      setCurrentFieldIndex(currentFieldIndex + 1);
    }
  };

  const handleWizardPrevious = () => {
    if (currentFieldIndex > 0) {
      setCurrentFieldIndex(currentFieldIndex - 1);
    }
  };

  const handleWizardSkip = () => {
    if (currentFieldIndex < emptyFields.length - 1) {
      setCurrentFieldIndex(currentFieldIndex + 1);
    }
  };

  const handleMarkComplete = async () => {
    await updateTripStatus(pendingStatus || 'completed');
  };
  const handleRemoveParticipant = async (participantId) => {
    if (!await confirm('Are you sure you want to remove this participant?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/participants/${participantId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      if (data.success) {
        await fetchParticipants();
        success('Participant removed successfully');
      } else {
        setError(data.error || 'Failed to remove participant');
      }
    } catch (err) {
      setError('Error removing participant: ' + err.message);
    }
  };

  useEffect(() => {
    if (id) {
      setIsInitializing(true);
      Promise.all([
        fetchTripDetails(),
        fetchParticipants(),
        fetchUsers(),
        fetchPlaces(),
        fetchAccommodation(),
        fetchItinerary(),
        fetchActivities()
      ]).finally(() => setIsInitializing(false));
    }
  }, [id]);

  useEffect(() => {
    if (trip && trip.status === 'completed') {
      fetchTripMedia();
      fetchReviews();
    }
  }, [trip]);

  useEffect(() => {
    if (trip && trip.status === 'completed') {
      setActiveTab('summary');
    }
  }, [trip]);

  const fetchTripDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        logout();
        return;
      }
      const response = await fetch(`/api/trips/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.status === 401) {
        logout();
        return;
      }
      const data = await response.json();
      if (data.success) {
        setTrip(data.data);
        setNewCapacity(data.data.max_participants || '');
        setPaymentData({
          total_package_cost: data.data.total_package_cost || '',
          amount_received: data.data.amount_received || '',
          payment_status: data.data.payment_status || 'pending'
        });
      } else {
        setError(data.error || 'Failed to fetch trip details');
      }
    } catch (err) {
      setError('Error fetching trip: ' + err.message);
    }
  };

  const fetchParticipants = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/participants`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      let data;
      try {
        data = await response.json();
      } catch (err) {
        console.error('Error parsing participants response:', err);
        setParticipants([]);
        return;
      }
      if (data.success) {
        setParticipants(data.data);
      }
    } catch (err) {
      console.error('Error fetching participants:', err);
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/users', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      let data;
      try {
        data = await response.json();
      } catch (err) {
        console.error('Error parsing users response:', err);
        setUsers([]);
        return;
      }
      if (data.success) {
        setUsers(data.data);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const handleAddParticipant = async (e) => {
    e.preventDefault();
    if (!selectedUserId) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/participants`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          user_id: selectedUserId,
          role_in_trip: selectedRole,
          emergency_contact: emergencyContact
        })
      });

      const data = await response.json();
      if (data.success) {
        setSelectedUserId('');
        setSelectedRole('member');
        setEmergencyContact('');
        setShowAddUser(false);
        await fetchParticipants();
        success('Participant added successfully');
      } else {
        setError(data.error || 'Failed to add participant');
      }
    } catch (err) {
      setError('Error adding participant: ' + err.message);
    }
  };

  const availableUsers = users.filter(user => 
    !participants.some(p => p.user_id === user.id)
  );

  const handleUpdatePayment = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/payment`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(paymentData)
      });

      const data = await response.json();
      if (data.success) {
        setShowPaymentForm(false);
        await fetchTripDetails();
        success('Payment details updated successfully');
      } else {
        setError(data.error || 'Failed to update payment');
      }
    } catch (err) {
      setError('Error updating payment: ' + err.message);
    }
  };

  // Fallback loader that reuses the financial summary when the dedicated endpoints return empty
  const fetchPlacesAndAccommodationFromSummary = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/expenses/summary`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (data.success && data.data) {
        const summaryPlaces = Array.isArray(data.data.places) ? data.data.places : [];
        const summaryHotels = Array.isArray(data.data.accommodation_details) ? data.data.accommodation_details : [];

        if (summaryPlaces.length && places.length === 0) {
          setPlaces(summaryPlaces);
        }

        if (summaryHotels.length && accommodation.length === 0) {
          setAccommodation(summaryHotels);
        }
      }
    } catch (err) {
      console.error('Error fetching places/hotels from summary:', err);
    }
  };

  const fetchPlaces = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/places`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setPlaces(data.data || []);
      } else {
        console.error('Places fetch failed:', data.error);
        setPlaces([]);
      }
    } catch (err) {
      console.error('Error fetching places:', err);
      setPlaces([]);
    }
  };

  const fetchAccommodation = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/accommodation`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      let data;
      try {
        data = await response.json();
      } catch (err) {
        console.error('Error parsing accommodation response:', err);
        setAccommodation([]);
        return;
      }
      if (data.success) {
        setAccommodation(data.data || []);
      } else {
        console.error('Accommodation fetch failed:', data.error);
        setAccommodation([]);
      }
    } catch (err) {
      console.error('Error fetching accommodation:', err);
      setAccommodation([]);
    }
  };

  const fetchItinerary = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/itinerary`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      let data;
      try {
        data = await response.json();
      } catch (err) {
        console.error('Error parsing itinerary response:', err);
        setItinerary([]);
        return;
      }
      if (data.success) {
        setItinerary(data.data || []);
      }
    } catch (err) {
      console.error('Error fetching itinerary:', err);
    }
  };

  const fetchActivities = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/activities`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      let data;
      try {
        data = await response.json();
      } catch (err) {
        console.error('Error parsing activities response:', err);
        setActivities([]);
        return;
      }
      if (data.success) {
        setActivities(data.data || []);
      }
    } catch (err) {
      console.error('Error fetching activities:', err);
    }
  };

  const fetchTripMedia = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/media`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      let data;
      try {
        data = await response.json();
      } catch (err) {
        console.error('Error parsing trip media response:', err);
        setTripMedia([]);
        return;
      }
      if (data.success) {
        setTripMedia(data.data || []);
      }
    } catch (err) {
      console.error('Error fetching trip media:', err);
    }
  };

  const fetchReviews = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/reviews`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setReviews(data.data || []);
      }
    } catch (err) {
      console.error('Error fetching reviews:', err);
    }
  };



  const handleAddPlace = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!placeData.place_name.trim()) {
      setError('Place name is required');
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/places`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...placeData,
          entry_ticket_cost: placeData.ticket_included_in_package ? (placeData.entry_ticket_cost || 0) : 0
        })
      });
      const data = await response.json();
      if (data.success) {
        setIsPlaceModalOpen(false);
        setPlaceData({ place_name: '', day_number: 1, entry_ticket_required: false, ticket_included_in_package: false, entry_ticket_cost: '', notes: '' });
        await fetchPlaces();
        success('Place added successfully');
      } else {
        setError(data.error || 'Failed to add place');
      }
    } catch (err) {
      setError('Error adding place: ' + err.message);
    }
  };

  const handleAddAccommodation = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!accommodationData.hotel_name.trim()) {
      setError('Hotel name is required');
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/accommodation`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...accommodationData,
          charge_amount: accommodationData.charge_amount || 0,
          rooms_count: accommodationData.rooms_count || 1
        })
      });
      const data = await response.json();
      if (data.success) {
        setIsAccommodationModalOpen(false);
        setAccommodationData({ hotel_name: '', room_type: '', rooms_count: 1, charge_amount: '', check_in: '', check_out: '', notes: '' });
        await fetchAccommodation();
        success('Accommodation added successfully');
      } else {
        setError(data.error || 'Failed to add accommodation');
      }
    } catch (err) {
      setError('Error adding accommodation: ' + err.message);
    }
  };

  const handleUploadAccommodationPhoto = async (accommodationId, file) => {
    if (!file) return;

    const formData = new FormData();
    formData.append('photo', file);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/accommodation/${accommodationId}/photos`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      const data = await response.json();
      if (data.success) {
        await fetchAccommodation();
        success('Photo uploaded successfully');
      } else {
        console.error('Failed to upload photo:', data.error);
        showError('Failed to upload photo: ' + data.error);
      }
    } catch (err) {
      console.error('Error uploading photo:', err);
      showError('Error uploading photo');
    }
  };

  const handleRemoveAccommodationPhoto = async (accommodationId, photoId) => {
    if (!await confirm('Are you sure you want to remove this photo?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/accommodation/${accommodationId}/photos/${photoId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        await fetchAccommodation();
        success('Photo removed successfully');
      } else {
        console.error('Failed to remove photo:', data.error);
        showError('Failed to remove photo: ' + data.error);
      }
    } catch (err) {
      console.error('Error removing photo:', err);
      showError('Error removing photo');
    }
  };

  const handleRemovePlace = async (placeId) => {
    if (!await confirm('Are you sure you want to remove this place?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/places/${placeId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        await fetchPlaces();
        success('Place removed successfully');
      } else {
        setError(data.error || 'Failed to remove place');
      }
    } catch (err) {
      setError('Error removing place: ' + err.message);
    }
  };

  const handleRemoveAccommodation = async (accommodationId) => {
    if (!await confirm('Are you sure you want to remove this accommodation?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/accommodation/${accommodationId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        await fetchAccommodation();
        success('Accommodation removed successfully');
      } else {
        setError(data.error || 'Failed to remove accommodation');
      }
    } catch (err) {
      setError('Error removing accommodation: ' + err.message);
    }
  };

  const handleAddItinerary = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/itinerary`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(itineraryData)
      });
      const data = await response.json();
      if (data.success) {
        setShowAddItinerary(false);
        setItineraryData({ day_number: 1, date: '', morning_plan: '', afternoon_plan: '', evening_plan: '', notes: '' });
        await fetchItinerary();
        success('Itinerary day added successfully');
      } else {
        setError(data.error || 'Failed to add itinerary');
      }
    } catch (err) {
      setError('Error adding itinerary: ' + err.message);
    }
  };

  const handleRemoveItinerary = async (itineraryId) => {
    if (!await confirm('Are you sure you want to remove this itinerary day?')) return;
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/itinerary/${itineraryId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        await fetchItinerary();
        success('Itinerary day removed successfully');
      } else {
        setError(data.error || 'Failed to remove itinerary');
      }
    } catch (err) {
      setError('Error removing itinerary: ' + err.message);
    }
  };

  const handleAddActivity = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!activityData.activity_name.trim()) {
      setError('Activity name is required');
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/activities`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...activityData,
          cost: activityData.cost || 0
        })
      });
      const data = await response.json();
      if (data.success) {
        setShowAddActivity(false);
        setActivityData({ day_number: 1, time_slot: 'morning', activity_name: '', start_time: '', end_time: '', location: '', cost: '', notes: '' });
        await fetchActivities();
        success('Activity added successfully');
      } else {
        setError(data.error || 'Failed to add activity');
      }
    } catch (err) {
      setError('Error adding activity: ' + err.message);
    }
  };

  const handleRemoveActivity = async (activityId) => {
    if (!await confirm('Are you sure you want to remove this activity?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${id}/activities/${activityId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        await fetchActivities();
        success('Activity removed successfully');
      } else {
        setError(data.error || 'Failed to remove activity');
      }
    } catch (err) {
      setError('Error removing activity: ' + err.message);
    }
  };


  if (isInitializing) return (
    <section className="py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center text-white">Loading trip details...</div>
      </div>
    </section>
  );

  if (!trip) return (
    <section className="py-6">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center text-red-400">Trip not found</div>
      </div>
    </section>
  );

  return (
    <section className="py-4 sm:py-6">
      <div className="max-w-7xl mx-auto px-3 sm:px-4">
        <div className="flex items-center gap-2 mb-4 sm:mb-6">
          <Link 
            to="/admin/trips" 
            className="flex items-center gap-1 text-gray-400 hover:text-white transition text-sm"
          >
            <ArrowLeft size={18} />
            <span className="hidden sm:inline">Back to Trips</span>
            <span className="sm:hidden">Back</span>
          </Link>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-900/20 border border-red-800 rounded-lg text-red-300 text-sm">
            {error}
          </div>
        )}

        {/* Trip Overview */}
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 mb-4">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white truncate">{trip.trip_name}</h1>
              <p className="text-gray-400 text-xs sm:text-sm">Code: {trip.trip_code}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {isUpdatingStatus && (
                <div className="flex items-center text-cuckoo-red animate-pulse">
                  <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                  <span className="text-xs">Sending...</span>
                </div>
              )}
              <select
                value={trip.status}
                onChange={handleStatusChange}
                disabled={isUpdatingStatus}
                className={`bg-gray-700 text-white px-2 py-1 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none text-xs sm:text-sm ${isUpdatingStatus ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <option value="scheduled">Scheduled</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                trip.status === 'scheduled' ? 'bg-blue-900/30 text-blue-400 border border-blue-800' :
                trip.status === 'ongoing' ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-800' :
                trip.status === 'completed' ? 'bg-green-900/30 text-green-400 border border-green-800' :
                trip.status === 'cancelled' ? 'bg-red-900/30 text-red-400 border border-red-800' :
                'bg-gray-800 text-gray-400 border border-gray-700'
              }`}>
                {trip.status}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            <div>
              <h3 className="text-xs sm:text-sm font-medium text-gray-400 mb-1 sm:mb-2">Duration</h3>
              <div className="flex items-center gap-1 sm:gap-2 text-sm sm:text-base">
                <Calendar size={14} className="hidden sm:block" />
                <span>{trip.total_days}D / {trip.total_nights}N</span>
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {formatDate(trip.start_date)} - {formatDate(trip.end_date)}
              </div>
              {trip.boarding_time && (
                <div className="text-sm text-gray-400 mt-1 flex items-center gap-1">
                  <Clock size={14} />
                  Boarding: {trip.boarding_time}
                </div>
              )}
              {trip.completion_time && (
                <div className="text-sm text-gray-400 mt-1 flex items-center gap-1">
                  <Clock size={14} />
                  Completed: {new Date(trip.completion_time).toLocaleString()}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-xs sm:text-sm font-medium text-gray-400 mb-1 sm:mb-2">Capacity</h3>
              {isEditingCapacity ? (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={newCapacity}
                    onChange={(e) => setNewCapacity(e.target.value)}
                    className="w-16 bg-gray-700 text-white px-2 py-1 rounded border border-gray-600 focus:border-cuckoo-red outline-none text-sm"
                    placeholder="Max"
                    min="0"
                  />
                  <button 
                    onClick={handleUpdateCapacity}
                    className="text-green-400 hover:text-green-300 text-sm"
                  >
                    Save
                  </button>
                  <button 
                    onClick={() => {
                      setIsEditingCapacity(false);
                      setNewCapacity(trip.max_participants || '');
                    }}
                    className="text-gray-400 hover:text-gray-300 text-sm"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1 sm:gap-2 group text-sm sm:text-base">
                  <Users size={14} className="hidden sm:block" />
                  <span className="font-semibold text-cuckoo-red">
                    {participants.length}
                    {trip.max_participants > 0 && <span className="text-gray-400"> / {trip.max_participants}</span>}
                  </span>
                  <button 
                    onClick={() => setIsEditingCapacity(true)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-white"
                    title="Edit Capacity"
                  >
                    <Edit2 size={14} />
                  </button>
                </div>
              )}
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-400 mb-2">Package</h3>
              <div>
                {trip.package_name ? (
                  <div>
                    <div className="font-medium">{trip.package_name}</div>
                    <div className="text-sm text-gray-400">{trip.destination}</div>
                  </div>
                ) : (
                  <span className="text-gray-500">Custom Trip</span>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-400 mb-2">Cost Details</h3>
              <div>
                {trip.total_package_cost ? (
                  <div>
                    <div className="font-semibold text-cuckoo-red">₹{parseFloat(trip.total_package_cost).toLocaleString()}</div>
                    <div className="text-sm text-gray-400">
                      ₹{trip.cost_per_person ? parseFloat(trip.cost_per_person).toLocaleString() : (
                        Math.round(trip.total_package_cost / (trip.max_participants > 0 ? trip.max_participants : 1)).toLocaleString()
                      )}/person
                    </div>
                    {trip.amount_received && (
                      <div className="text-xs text-green-400 mt-1">
                        Received: ₹{parseFloat(trip.amount_received).toLocaleString()}
                      </div>
                    )}
                    {trip.total_package_cost && (
                      <div className="text-xs text-yellow-400 mt-1">
                        Pending: ₹{(parseFloat(trip.total_package_cost) - (parseFloat(trip.amount_received) || 0)).toLocaleString()}
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={() => setShowPaymentForm(true)}
                    className="text-sm text-blue-400 hover:text-blue-300"
                  >
                    + Add Cost Details
                  </button>
                )}
              </div>
            </div>
          </div>

          {(trip.pickup_point || trip.drop_point) && (
            <div className="mt-6 pt-6 border-t border-gray-700">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {trip.pickup_point && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-400 mb-2">Pickup Point</h3>
                    <div className="flex items-center gap-2">
                      <MapPin size={16} />
                      <span>{trip.pickup_point}</span>
                    </div>
                  </div>
                )}
                {trip.drop_point && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-400 mb-2">Drop Point</h3>
                    <div className="flex items-center gap-2">
                      <MapPin size={16} />
                      <span>{trip.drop_point}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Payment Management */}
        {showPaymentForm && (
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 mb-8">
            <h2 className="text-xl font-bold mb-4">Update Payment Details</h2>
            <form onSubmit={handleUpdatePayment} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="number"
                placeholder="Total Package Cost (₹) - e.g. 15000"
                value={paymentData.total_package_cost}
                onChange={(e) => setPaymentData({ ...paymentData, total_package_cost: e.target.value })}
                className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                min="0"
                step="0.01"
                required
              />
              <input
                type="number"
                placeholder="Amount Received (₹) - e.g. 5000"
                value={paymentData.amount_received}
                onChange={(e) => setPaymentData({ ...paymentData, amount_received: e.target.value })}
                className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                min="0"
                step="0.01"
              />
              <select
                value={paymentData.payment_status}
                onChange={(e) => setPaymentData({ ...paymentData, payment_status: e.target.value })}
                className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
              >
                <option value="pending">Pending</option>
                <option value="partial">Partial</option>
                <option value="paid">Paid</option>
              </select>
              <div className="col-span-3 flex gap-3">
                <button
                  type="submit"
                  className="px-6 py-2 bg-cuckoo-red hover:bg-red-700 text-white rounded-lg transition"
                >
                  Update Payment
                </button>
                <button
                  type="button"
                  onClick={() => setShowPaymentForm(false)}
                  className="px-6 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Trip Management Tabs */}
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-3 sm:p-4 md:p-6">
          <div className="flex flex-col gap-3 mb-4 sm:mb-6">
            {/* Tab Buttons - Horizontal scroll on mobile */}
            <div className="overflow-x-auto -mx-3 px-3 pb-2 scrollbar-hide">
              <div className="flex gap-2 w-max sm:w-auto sm:flex-wrap">
              {trip.status !== 'completed' ? (
                <>
                  <button
                    onClick={() => setActiveTab('participants')}
                    className={`px-3 py-1.5 rounded-lg transition text-xs sm:text-sm flex items-center whitespace-nowrap ${activeTab === 'participants' ? 'bg-cuckoo-red text-white' : 'bg-gray-700 text-gray-300'}`}
                  >
                    <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5" /> <span className="hidden xs:inline">Participants</span><span className="xs:hidden">People</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('itinerary')}
                    className={`px-3 py-1.5 rounded-lg transition text-xs sm:text-sm flex items-center whitespace-nowrap ${activeTab === 'itinerary' ? 'bg-cuckoo-red text-white' : 'bg-gray-700 text-gray-300'}`}
                  >
                    <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5" /> Itinerary
                  </button>
                  <button
                    onClick={() => setActiveTab('accommodation')}
                    className={`px-3 py-1.5 rounded-lg transition text-xs sm:text-sm flex items-center whitespace-nowrap ${activeTab === 'accommodation' ? 'bg-cuckoo-red text-white' : 'bg-gray-700 text-gray-300'}`}
                  >
                    <Hotel className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5" /> Hotels
                  </button>
                  <button
                    onClick={() => setActiveTab('food')}
                    className={`px-3 py-1.5 rounded-lg transition text-xs sm:text-sm flex items-center whitespace-nowrap ${activeTab === 'food' ? 'bg-cuckoo-red text-white' : 'bg-gray-700 text-gray-300'}`}
                  >
                    <Utensils className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5" /> Food
                  </button>
                  <button
                    onClick={() => setActiveTab('transport')}
                    className={`px-3 py-1.5 rounded-lg transition text-xs sm:text-sm flex items-center whitespace-nowrap ${activeTab === 'transport' ? 'bg-cuckoo-red text-white' : 'bg-gray-700 text-gray-300'}`}
                  >
                    <Car className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5" /> Transport
                  </button>
                  {trip.status === 'ongoing' && (
                    <button
                      onClick={() => setActiveTab('expenses')}
                      className={`px-3 py-1.5 rounded-lg transition text-xs sm:text-sm flex items-center whitespace-nowrap ${activeTab === 'expenses' ? 'bg-cuckoo-red text-white' : 'bg-gray-700 text-gray-300'}`}
                    >
                      <Wallet className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5" /> Expenses
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button
                    onClick={() => setActiveTab('summary')}
                    className={`px-3 py-1.5 rounded-lg transition text-xs sm:text-sm flex items-center whitespace-nowrap ${activeTab === 'summary' ? 'bg-cuckoo-red text-white' : 'bg-gray-700 text-gray-300'}`}
                  >
                    <ClipboardList className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5" /> Summary
                  </button>
                  <button
                    onClick={() => setActiveTab('media')}
                    className={`px-3 py-1.5 rounded-lg transition text-xs sm:text-sm flex items-center whitespace-nowrap ${activeTab === 'media' ? 'bg-cuckoo-red text-white' : 'bg-gray-700 text-gray-300'}`}
                  >
                    <ImageIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5" /> Media
                  </button>
                </>
              )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {trip.total_package_cost && trip.status !== 'completed' && (
                <button
                  onClick={() => setShowPaymentForm(!showPaymentForm)}
                  className="flex-1 sm:flex-initial px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg transition text-xs sm:text-sm"
                >
                  <CreditCard className="w-3.5 h-3.5 sm:w-4 sm:h-4 inline mr-1" /> Payment
                </button>
              )}
              {activeTab === 'participants' && (
                <button
                  onClick={() => setShowAddUser(!showAddUser)}
                  className="flex-1 sm:flex-initial px-3 py-2 bg-cuckoo-red hover:bg-red-700 text-white rounded-lg transition text-sm"
                >
                  + Add
                </button>
              )}
            </div>
          </div>

          {/* Participants Tab */}
          {activeTab === 'participants' && showAddUser && (
            <div className="mb-6 p-4 bg-gray-700/50 border border-gray-600 rounded-lg">
              <h3 className="text-lg font-medium mb-4">Add Participant</h3>
              <form onSubmit={handleAddParticipant} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">User</label>
                  <select
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                    required
                  >
                    <option value="">Select User</option>
                    {availableUsers.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.name} - {user.phone}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Role</label>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                  >
                    <option value="member">Member</option>
                    <option value="leader">Leader</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Emergency Contact</label>
                  <input
                    type="tel"
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    placeholder="Emergency Contact"
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-cuckoo-red hover:bg-red-700 text-white rounded-lg transition"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddUser(false)}
                    className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'participants' && trip.status !== 'completed' && (
            <div>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-700/50 border-b border-gray-600">
                      <th className="text-left p-4 text-sm">Name</th>
                      <th className="text-left p-4 text-sm">Contact</th>
                      <th className="text-left p-4 text-sm">Emergency</th>
                      <th className="text-left p-4 text-sm">Role</th>
                      <th className="text-left p-4 text-sm">Joined</th>
                      <th className="text-right p-4 text-sm">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {participants.map((participant) => (
                      <tr key={participant.id} className="border-b border-gray-700 hover:bg-gray-700/30">
                        <td className="p-4">
                          <div className="font-semibold text-sm">{participant.name}</div>
                        </td>
                        <td className="p-4 text-gray-300 text-sm">
                          <div>{participant.phone}</div>
                          {participant.email && (
                            <div className="text-xs text-gray-400">{participant.email}</div>
                          )}
                        </td>
                        <td className="p-4 text-gray-300 text-sm">
                          {participant.emergency_contact || '-'}
                        </td>
                        <td className="p-4">
                          <select
                            value={participant.role_in_trip}
                            onChange={async (e) => {
                              const newRole = e.target.value;
                              const token = localStorage.getItem('token');
                              const response = await fetch(`/api/trips/${id}/participants/${participant.id}/role`, {
                                method: 'PATCH',
                                headers: {
                                  'Content-Type': 'application/json',
                                  'Authorization': `Bearer ${token}`
                                },
                                body: JSON.stringify({ role_in_trip: newRole })
                              });
                              let data;
                              try {
                                data = await response.json();
                              } catch (err) {
                                showError('Unexpected server response. Please check backend API and proxy config.');
                                return;
                              }
                              if (data.success) {
                                setParticipants((prev) => prev.map(p => p.id === participant.id ? { ...p, role_in_trip: newRole } : p));
                                success('Role updated successfully');
                              } else {
                                showError(data.error || 'Failed to update role');
                              }
                            }}
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              participant.role_in_trip === 'leader'
                                ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-800'
                                : 'bg-gray-800 text-gray-400 border border-gray-700'
                            }`}
                          >
                            <option value="member">Member</option>
                            <option value="leader">Leader</option>
                          </select>
                        </td>
                        <td className="p-4 text-gray-400 text-xs sm:text-sm">
                          {formatDate(participant.joined_at)}
                        </td>
                        <td className="p-4">
                          <div className="flex gap-2 justify-end">
                            <button 
                              onClick={() => handleRemoveParticipant(participant.id)}
                              className="px-3 py-1 bg-red-900/30 text-red-400 rounded-lg hover:bg-red-900/50 text-xs"
                            >
                              Remove
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Mobile Card View */}
              <div className="md:hidden space-y-3">
                {participants.map((participant) => (
                  <div key={participant.id} className="bg-gray-700/50 border border-gray-600 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-white text-sm">{participant.name}</h4>
                        <div className="text-xs text-gray-400 mt-1">{participant.phone}</div>
                        {participant.email && (
                          <div className="text-xs text-gray-500">{participant.email}</div>
                        )}
                        {participant.emergency_contact && (
                          <div className="text-xs text-red-400 mt-1">Emergency: {participant.emergency_contact}</div>
                        )}
                      </div>
                      <span className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap ml-2 ${
                        participant.role_in_trip === 'leader'
                          ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-800'
                          : 'bg-gray-800 text-gray-400 border border-gray-700'
                      }`}>
                        {participant.role_in_trip}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs text-gray-400">
                      <span>Joined: {formatDate(participant.joined_at)}</span>
                      <button 
                        onClick={() => handleRemoveParticipant(participant.id)}
                        className="px-3 py-1 bg-red-900/30 text-red-400 rounded hover:bg-red-900/50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              {participants.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                  No participants added yet.
                </div>
              )}
            </div>
          )}

          {/* Itinerary Tab - Add Place Modal */}
          <Modal
            isOpen={isPlaceModalOpen}
            onClose={() => setIsPlaceModalOpen(false)}
            title="Add Place to Visit"
            width="max-w-xl"
          >
            <form onSubmit={handleAddPlace} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Place Name</label>
                  <input
                    type="text"
                    placeholder="Place Name (e.g. Gateway of India)"
                    value={placeData.place_name}
                    onChange={(e) => setPlaceData({ ...placeData, place_name: e.target.value })}
                    className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Day Number</label>
                  <input
                    type="number"
                    placeholder="Day Number (e.g. 1)"
                    value={placeData.day_number}
                    onChange={(e) => setPlaceData({ ...placeData, day_number: parseInt(e.target.value) || 1 })}
                    className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                    min="1"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-300 mb-2">Entry Ticket Required</label>
                  <label className="flex items-center gap-2 text-gray-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={placeData.entry_ticket_required}
                      onChange={(e) => setPlaceData({ ...placeData, entry_ticket_required: e.target.checked, ticket_included_in_package: false, entry_ticket_cost: '' })}
                      className="rounded w-5 h-5 text-cuckoo-red focus:ring-cuckoo-red"
                    />
                    <span>Entry Ticket Required</span>
                  </label>
                  
                  {placeData.entry_ticket_required ? (
                    <div className="mt-3 pl-4 border-l-2 border-gray-600">
                      <label className="flex items-center gap-2 text-gray-300 cursor-pointer mb-2">
                        <input
                          type="checkbox"
                          checked={placeData.ticket_included_in_package}
                          onChange={(e) => setPlaceData({ ...placeData, ticket_included_in_package: e.target.checked })}
                          className="rounded w-4 h-4 text-cuckoo-red focus:ring-cuckoo-red"
                        />
                        <span className="text-sm">Ticket included in package</span>
                      </label>
                      
                      {placeData.ticket_included_in_package ? (
                        <div className="mt-2">
                          <label className="block text-xs text-gray-400 mb-1">Entry Ticket Cost (₹)</label>
                          <input
                            type="number"
                            placeholder="Entry Ticket Cost - e.g. 250"
                            value={placeData.entry_ticket_cost}
                            onChange={(e) => setPlaceData({ ...placeData, entry_ticket_cost: e.target.value })}
                            className="bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full text-sm"
                            min="0"
                            step="0.01"
                          />
                          <p className="text-xs text-blue-400 mt-2 flex items-center gap-1">
                            <CheckCircle className="w-4 h-4" />
                            Entry ticket cost will be included in trip expenses
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-yellow-400 mt-2 flex items-center gap-1">
                          <Ticket className="w-4 h-4" />
                          Members will pay for entry tickets separately at the venue
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-green-400 mt-2 flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" />
                      No entry ticket required - free entry
                    </p>
                  )}
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setIsPlaceModalOpen(false)} className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-cuckoo-red hover:bg-red-700 text-white rounded-lg transition">
                  Add Place
                </button>
              </div>
            </form>
          </Modal>



          {/* Accommodation Modal */}
          <Modal
            isOpen={isAccommodationModalOpen}
            onClose={() => setIsAccommodationModalOpen(false)}
            title="Add Accommodation"
            width="max-w-2xl"
          >
            <form onSubmit={handleAddAccommodation} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Hotel Name</label>
                  <input
                    type="text"
                    placeholder="Hotel Name (e.g. Taj Palace)"
                    value={accommodationData.hotel_name}
                    onChange={(e) => setAccommodationData({ ...accommodationData, hotel_name: e.target.value })}
                    className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Room Type</label>
                  <input
                    type="text"
                    placeholder="Room Type (e.g. Deluxe Suite)"
                    value={accommodationData.room_type}
                    onChange={(e) => setAccommodationData({ ...accommodationData, room_type: e.target.value })}
                    className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Number of Rooms</label>
                  <input
                    type="number"
                    placeholder="Number of Rooms (e.g. 2)"
                    value={accommodationData.rooms_count}
                    onChange={(e) => setAccommodationData({ ...accommodationData, rooms_count: parseInt(e.target.value) || 1 })}
                    className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Charge Amount (₹)</label>
                  <input
                    type="number"
                    placeholder="Charge Amount (₹) - e.g. 4000"
                    value={accommodationData.charge_amount}
                    onChange={(e) => setAccommodationData({ ...accommodationData, charge_amount: e.target.value })}
                    className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                    min="0"
                    step="0.01"
                    disabled={trip.status !== 'ongoing'}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Check-in Date</label>
                  <input
                    type="date"
                    value={accommodationData.check_in}
                    onChange={(e) => setAccommodationData({ ...accommodationData, check_in: e.target.value })}
                    className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Check-out Date</label>
                  <input
                    type="date"
                    value={accommodationData.check_out}
                    onChange={(e) => setAccommodationData({ ...accommodationData, check_out: e.target.value })}
                    className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                  />
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setIsAccommodationModalOpen(false)} className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-cuckoo-red hover:bg-red-700 text-white rounded-lg transition">
                  Add Hotel
                </button>
              </div>
            </form>
          </Modal>

          {activeTab === 'accommodation' && (
            <div>
              {/* Helpful Information Note */}
              <div className="p-4 bg-blue-900/20 border border-blue-800 rounded-lg mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <p className="text-blue-300 text-sm">
                  <strong><Hotel className="w-4 h-4 inline mr-1" /> Note:</strong> Enter hotel accommodation details and costs here. Transport costs go in Transport tab, entry tickets and activities in Itinerary tab.
                </p>
                <button
                  onClick={() => setIsAccommodationModalOpen(true)}
                  className="flex-1 sm:flex-initial px-3 sm:px-4 py-2 bg-cuckoo-red hover:bg-red-700 text-white rounded-lg transition text-sm sm:text-base whitespace-nowrap"
                >
                  + Add Hotel
                </button>
              </div>

              <div className="space-y-4">
                {accommodation
                  .sort((a, b) => new Date(a.check_in || '1970-01-01') - new Date(b.check_in || '1970-01-01'))
                  .map((hotel) => (
                  <div key={hotel.id} className="bg-gray-700/50 border border-gray-600 rounded-lg p-4 relative">
                    <button
                      onClick={() => handleRemoveAccommodation(hotel.id)}
                      className="absolute top-2 right-2 text-red-400 hover:text-red-300"
                      title="Remove accommodation"
                    >
                      <Trash2 size={16} />
                    </button>
                    <div className="mb-4 pr-6">
                      <h4 className="font-semibold text-white text-base sm:text-lg mb-1">{hotel.hotel_name}</h4>
                      {hotel.room_type && (
                        <div className="text-xs sm:text-sm text-gray-400">{hotel.room_type}</div>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 mb-3 text-xs sm:text-sm">
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Rooms</label>
                        <div className="text-white">{hotel.rooms_count || 1}</div>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Charge (₹)</label>
                        <input
                          type="number"
                          defaultValue={hotel.charge_amount || 0}
                          onBlur={async (e) => {
                            const val = e.target.value;
                            try {
                              const token = localStorage.getItem('token');
                              await fetch(`/api/trips/${id}/accommodation/${hotel.id}`, {
                                method: 'PUT',
                                headers: { 
                                  'Content-Type': 'application/json',
                                  'Authorization': `Bearer ${token}`
                                },
                                body: JSON.stringify({ charge_amount: val === '' ? 0 : parseFloat(val) })
                              });
                              await fetchAccommodation();
                              success('Charge amount updated successfully');
                            } catch (err) {
                              console.error('Failed updating charge amount', err);
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.target.blur();
                            }
                          }}
                          min="0"
                          step="0.01"
                          disabled={trip.status !== 'ongoing'}
                          className="w-full bg-gray-800 text-white px-2 py-1 rounded border border-gray-600 focus:border-cuckoo-red outline-none text-xs sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Check-in</label>
                        <div className="text-white text-xs">
                          {hotel.check_in ? formatDate(hotel.check_in) : 'N/A'}
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Check-out</label>
                        <div className="text-white text-xs">
                          {hotel.check_out ? formatDate(hotel.check_out) : 'N/A'}
                        </div>
                      </div>
                    </div>
                    
                    {hotel.notes && (
                      <div className="mt-3 pt-3 border-t border-gray-600">
                        <label className="block text-xs text-gray-400 mb-1">Notes</label>
                        <div className="text-sm text-gray-300">{hotel.notes}</div>
                      </div>
                    )}

                    {/* Photos Section */}
                    <div className="mt-4 pt-3 border-t border-gray-600">
                      <label className="block text-xs text-gray-400 mb-2">Photos</label>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {hotel.photos && hotel.photos.map(photo => (
                          <div key={photo.id} className="relative group w-20 h-20">
                            <img 
                              src={`/${photo.photo_path}`} 
                              alt="Hotel" 
                              className="w-full h-full object-cover rounded"
                            />
                            <button
                              onClick={() => handleRemoveAccommodationPhoto(hotel.id, photo.id)}
                              className="absolute top-0 right-0 bg-red-600 text-white p-1 rounded-bl opacity-0 group-hover:opacity-100 transition-opacity"
                              title="Remove photo"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleUploadAccommodationPhoto(hotel.id, e.target.files[0])}
                          className="text-xs text-gray-400 file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-gray-700 file:text-white hover:file:bg-gray-600"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {accommodation.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                  No accommodation added yet.
                </div>
              )}
            </div>
          )}

          {/* Transport Tab */}
          {activeTab === 'transport' && trip.status !== 'completed' && (
            <TransportTab tripId={id} tripData={trip} allowAssignment={true} allowExpenseEntry={trip.status === 'ongoing'} />
          )}
          
          {/* Transport Summary for Completed Trips */}
          {activeTab === 'transport' && trip.status === 'completed' && (
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Transport Summary (Read-Only)</h3>
              <TransportTab tripId={id} tripData={trip} readOnly={true} />
            </div>
          )}

          {/* Itinerary Tab - Add Activity Form */}
          {activeTab === 'itinerary' && showAddActivity && (
            <div className="mb-6 p-4 bg-gray-700/50 border border-gray-600 rounded-lg">
              <h3 className="text-lg font-medium mb-4">Add Activity</h3>
              <form onSubmit={handleAddActivity} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Day Number</label>
                    <input
                      type="number"
                      value={activityData.day_number}
                      onChange={(e) => setActivityData({ ...activityData, day_number: parseInt(e.target.value) || 1 })}
                      className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                      min="1"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Time Slot</label>
                    <select
                      value={activityData.time_slot}
                      onChange={(e) => setActivityData({ ...activityData, time_slot: e.target.value })}
                      className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                    >
                      <option value="morning">Morning</option>
                      <option value="afternoon">Afternoon</option>
                      <option value="evening">Evening</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Activity Name</label>
                    <input
                      type="text"
                      value={activityData.activity_name}
                      onChange={(e) => setActivityData({ ...activityData, activity_name: e.target.value })}
                      className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Start Time</label>
                    <input
                      type="time"
                      value={activityData.start_time}
                      onChange={(e) => setActivityData({ ...activityData, start_time: e.target.value })}
                      className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">End Time</label>
                    <input
                      type="time"
                      value={activityData.end_time}
                      onChange={(e) => setActivityData({ ...activityData, end_time: e.target.value })}
                      className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Cost (₹)</label>
                    <input
                      type="number"
                      value={activityData.cost}
                      onChange={(e) => setActivityData({ ...activityData, cost: e.target.value })}
                      className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                      min="0"
                      step="0.01"
                      disabled={trip.status !== 'ongoing'}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Location</label>
                  <input
                    type="text"
                    value={activityData.location}
                    onChange={(e) => setActivityData({ ...activityData, location: e.target.value })}
                    className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Notes</label>
                  <textarea
                    value={activityData.notes}
                    onChange={(e) => setActivityData({ ...activityData, notes: e.target.value })}
                    className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                    rows="2"
                  />
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="px-4 py-2 bg-cuckoo-red hover:bg-red-700 text-white rounded-lg transition">
                    Add Activity
                  </button>
                  <button type="button" onClick={() => setShowAddActivity(false)} className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Itinerary Tab - Add Day Plan Form */}
          {activeTab === 'itinerary' && showAddItinerary && (
            <div className="mb-6 p-4 bg-gray-700/50 border border-gray-600 rounded-lg">
              <h3 className="text-lg font-medium mb-4">Add Day Plan</h3>
              <form onSubmit={handleAddItinerary} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Day Number</label>
                    <input
                      type="number"
                      placeholder="Day Number (e.g. 1)"
                      value={itineraryData.day_number}
                      onChange={(e) => setItineraryData({ ...itineraryData, day_number: parseInt(e.target.value) || 1 })}
                      className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                      min="1"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Date</label>
                    <input
                      type="date"
                      value={itineraryData.date}
                      onChange={(e) => setItineraryData({ ...itineraryData, date: e.target.value })}
                      className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Morning Plan</label>
                  <textarea
                    placeholder="Morning activities and plans (e.g. Visit museum)"
                    value={itineraryData.morning_plan}
                    onChange={(e) => setItineraryData({ ...itineraryData, morning_plan: e.target.value })}
                    className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                    rows="2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Afternoon Plan</label>
                  <textarea
                    placeholder="Afternoon activities and plans (e.g. Lunch at local restaurant)"
                    value={itineraryData.afternoon_plan}
                    onChange={(e) => setItineraryData({ ...itineraryData, afternoon_plan: e.target.value })}
                    className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                    rows="2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Evening Plan</label>
                  <textarea
                    placeholder="Evening activities and plans (e.g. Beach walk)"
                    value={itineraryData.evening_plan}
                    onChange={(e) => setItineraryData({ ...itineraryData, evening_plan: e.target.value })}
                    className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                    rows="2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Notes</label>
                  <textarea
                    placeholder="Additional notes for this day (e.g. Special requirements)"
                    value={itineraryData.notes}
                    onChange={(e) => setItineraryData({ ...itineraryData, notes: e.target.value })}
                    className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                    rows="2"
                  />
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="px-4 py-2 bg-cuckoo-red hover:bg-red-700 text-white rounded-lg transition">
                    Add Day Plan
                  </button>
                  <button type="button" onClick={() => setShowAddItinerary(false)} className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'itinerary' && (
            <div className="space-y-4">
              {/* Helpful Information Note */}
              <div className="p-4 bg-blue-900/20 border border-blue-800 rounded-lg">
                <p className="text-blue-300 text-sm">
                  <strong><ClipboardList className="w-4 h-4 inline mr-1" /> Note:</strong> Enter place entry ticket costs and activity costs here. Transport costs go in the Transport tab, hotel costs in Hotels tab, and other expenses in the Other Expenses tab.
                </p>
              </div>

              {/* Add Buttons - Responsive Layout */}
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setIsPlaceModalOpen(true)}
                  className="flex-1 sm:flex-initial px-3 sm:px-4 py-2 bg-cuckoo-red hover:bg-red-700 text-white rounded-lg transition text-sm sm:text-base whitespace-nowrap"
                >
                  + Place
                </button>
                <button
                  onClick={() => setShowAddActivity(!showAddActivity)}
                  className="flex-1 sm:flex-initial px-3 sm:px-4 py-2 bg-cuckoo-red hover:bg-red-700 text-white rounded-lg transition text-sm sm:text-base whitespace-nowrap"
                >
                  + Activity
                </button>
                <button
                  onClick={() => setShowAddItinerary(!showAddItinerary)}
                  className="flex-1 sm:flex-initial px-3 sm:px-4 py-2 bg-cuckoo-red hover:bg-red-700 text-white rounded-lg transition text-sm sm:text-base whitespace-nowrap"
                >
                  + Day Plan
                </button>
              </div>

              {/* Places Section - Collapsible */}
              <div className="border border-gray-700 rounded-lg overflow-hidden">
                <button
                  onClick={() => setExpandedItinerarySection(expandedItinerarySection === 'places' ? null : 'places')}
                  className="w-full px-4 sm:px-6 py-3 sm:py-4 bg-gray-800/50 hover:bg-gray-800 flex items-center justify-between transition"
                >
                  <h3 className="text-base sm:text-lg font-semibold text-white flex items-center gap-2">
                    <MapPin className="w-4 h-4 inline mr-2" /> Places to Visit ({places.length})
                  </h3>
                  <span className="text-gray-400 text-xl">
                    {expandedItinerarySection === 'places' ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </span>
                </button>
                
                {expandedItinerarySection === 'places' && (
                  <div className="p-4 sm:p-6 space-y-4 bg-gray-900/30">
                    {places.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {places
                          .sort((a, b) => a.day_number - b.day_number)
                          .map((place) => (
                    <div key={place.id} className="bg-gray-700/50 border border-gray-600 rounded-lg p-4 relative">
                      <button
                        onClick={() => handleRemovePlace(place.id)}
                        className="absolute top-2 right-2 text-red-400 hover:text-red-300"
                        title="Remove place"
                      >
                        <Trash2 size={16} />
                      </button>
                      <div className="flex justify-between items-start mb-3 pr-6">
                        <div>
                          <h4 className="font-semibold text-white">{place.place_name}</h4>
                          <span className="text-sm text-gray-400">Day {place.day_number}</span>
                        </div>
                        <span className="text-xs bg-cuckoo-red text-white px-2 py-1 rounded">Day {place.day_number}</span>
                      </div>
                      
                      <div className="text-sm">
                        {place.entry_ticket_required ? (
                          place.ticket_included_in_package ? (
                            <div className="bg-blue-900/30 border border-blue-700/50 rounded-lg p-3">
                              <div className="flex items-center gap-2 text-blue-400 font-medium mb-1">
                                <Ticket className="w-4 h-4" />
                                Ticket Included in Package
                              </div>
                              <p className="text-xs text-blue-300/80">Cost: ₹{place.entry_ticket_cost || 0} (included in trip expenses)</p>
                            </div>
                          ) : (
                            <div className="bg-yellow-900/30 border border-yellow-700/50 rounded-lg p-3">
                              <div className="flex items-center gap-2 text-yellow-400 font-medium mb-1">
                                <Ticket className="w-4 h-4" />
                                Members Pay Separately
                              </div>
                              <p className="text-xs text-yellow-300/80">Entry ticket not included - members pay at venue</p>
                            </div>
                          )
                        ) : (
                          <div className="bg-green-900/30 border border-green-700/50 rounded-lg p-3">
                            <div className="flex items-center gap-2 text-green-400 font-medium mb-1">
                              <CheckCircle className="w-4 h-4" />
                              Free Entry
                            </div>
                            <p className="text-xs text-green-300/80">No entry ticket required</p>
                          </div>
                        )}
                        {place.notes && (
                          <p className="text-xs text-gray-400 mt-2 italic">{place.notes}</p>
                        )}
                      </div>
                    </div>
                  ))}
                      </div>
                    ) : (
                      <div className="text-center py-6 sm:py-8 text-gray-400 text-sm">
                        No places added yet.
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Activities Section - Collapsible */}
              <div className="border border-gray-700 rounded-lg overflow-hidden">
                <button
                  onClick={() => setExpandedItinerarySection(expandedItinerarySection === 'activities' ? null : 'activities')}
                  className="w-full px-4 sm:px-6 py-3 sm:py-4 bg-gray-800/50 hover:bg-gray-800 flex items-center justify-between transition"
                >
                  <h3 className="text-base sm:text-lg font-semibold text-white flex items-center gap-2">
                    <Clock className="w-4 h-4 inline mr-2" /> Activities Schedule ({activities.length})
                  </h3>
                  <span className="text-gray-400 text-xl">
                    {expandedItinerarySection === 'activities' ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </span>
                </button>
                
                {expandedItinerarySection === 'activities' && (
                  <div className="p-4 sm:p-6 space-y-4 bg-gray-900/30">
                    {activities.length > 0 ? (
                      <div className="space-y-4">
                        {['morning', 'afternoon', 'evening'].map(timeSlot => {
                          const slotActivities = activities.filter(a => a.time_slot === timeSlot).sort((a, b) => a.day_number - b.day_number || a.display_order - b.display_order);
                          if (slotActivities.length === 0) return null;
                          
                          return (
                            <div key={timeSlot} className="bg-gray-700/30 border border-gray-600 rounded-lg p-4">
                              <h4 className="font-semibold text-white mb-3 capitalize flex items-center gap-2 text-sm sm:text-base">
                                {timeSlot === 'morning' && '🌅'}
                                {timeSlot === 'afternoon' && '☀️'}
                                {timeSlot === 'evening' && '🌙'}
                                {timeSlot} Activities
                              </h4>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {slotActivities.map((activity) => (
                                  <div key={activity.id} className="bg-gray-800/50 border border-gray-600 rounded p-3 relative">
                                    <button
                                      onClick={() => handleRemoveActivity(activity.id)}
                                      className="absolute top-1 right-1 text-red-400 hover:text-red-300"
                                      title="Remove activity"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                    <div className="pr-6">
                                      <div className="font-medium text-white text-xs sm:text-sm">{activity.activity_name}</div>
                                      <div className="text-xs text-gray-400 mt-1">
                                        Day {activity.day_number}
                                        {activity.start_time && ` • ${activity.start_time}`}
                                        {activity.end_time && ` - ${activity.end_time}`}
                                      </div>
                                      {activity.location && (
                                        <div className="text-xs text-gray-500">📍 {activity.location}</div>
                                      )}
                                      <div className="mt-2">
                                        <label className="block text-xs text-gray-400 mb-1">Entry Ticket / Cost (₹)</label>
                                        <input
                                          type="number"
                                          defaultValue={activity.cost || 0}
                                          onBlur={async (e) => {
                                            const val = e.target.value;
                                            try {
                                              const token = localStorage.getItem('token');
                                              await fetch(`/api/trips/${id}/activities/${activity.id}`, {
                                                method: 'PUT',
                                                headers: { 
                                                  'Content-Type': 'application/json',
                                                  'Authorization': `Bearer ${token}`
                                                },
                                                body: JSON.stringify({ 
                                                  ...activity,
                                                  cost: val === '' ? 0 : parseFloat(val) 
                                                })
                                              });
                                              await fetchActivities();
                                              success('Activity cost updated successfully');
                                            } catch (err) {
                                              console.error('Failed updating activity cost', err);
                                            }
                                          }}
                                          onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                              e.target.blur();
                                            }
                                          }}
                                          min="0"
                                          step="0.01"
                                          disabled={trip.status !== 'ongoing'}
                                          className="w-full bg-gray-800 text-white px-2 py-1 rounded border border-gray-600 focus:border-cuckoo-red outline-none text-xs sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                          placeholder="Cost (₹)"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-6 sm:py-8 text-gray-400 text-sm">
                        No activities added yet.
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Daily Plans Section - Collapsible */}
              <div className="border border-gray-700 rounded-lg overflow-hidden">
                <button
                  onClick={() => setExpandedItinerarySection(expandedItinerarySection === 'schedule' ? null : 'schedule')}
                  className="w-full px-4 sm:px-6 py-3 sm:py-4 bg-gray-800/50 hover:bg-gray-800 flex items-center justify-between transition"
                >
                  <h3 className="text-base sm:text-lg font-semibold text-white flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> Daily Schedule ({itinerary.length})
                  </h3>
                  <span className="text-gray-400 text-xl">
                    {expandedItinerarySection === 'schedule' ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </span>
                </button>
                
                {expandedItinerarySection === 'schedule' && (
                  <div className="p-4 sm:p-6 space-y-4 bg-gray-900/30">
                    {itinerary.length > 0 ? (
                      <div className="space-y-4">
                        {itinerary
                          .sort((a, b) => a.day_number - b.day_number)
                          .map((day) => (
                          <div key={day.id} className="bg-gray-700/50 border border-gray-600 rounded-lg p-4 relative">
                            <button
                              onClick={() => handleRemoveItinerary(day.id)}
                              className="absolute top-2 right-2 text-red-400 hover:text-red-300"
                              title="Remove day plan"
                            >
                              <Trash2 size={16} />
                            </button>
                            <div className="flex justify-between items-start mb-4 pr-6">
                              <div>
                                <h4 className="font-semibold text-white text-base sm:text-lg">Day {day.day_number}</h4>
                                {day.date && (
                                  <div className="text-xs sm:text-sm text-gray-400">{formatDate(day.date)}</div>
                                )}
                              </div>
                              <span className="text-xs bg-cuckoo-red text-white px-2 py-1 rounded whitespace-nowrap">Day {day.day_number}</span>
                            </div>
                            
                            <div className="space-y-3">
                              {day.morning_plan && (
                                <div className="bg-gray-800/50 p-3 rounded">
                                  <div className="text-yellow-400 font-medium text-xs sm:text-sm mb-2 flex items-center gap-2">
                                    🌅 <span>Morning Plan</span>
                                  </div>
                                  <div className="text-gray-300 text-xs sm:text-sm leading-relaxed">{day.morning_plan}</div>
                                </div>
                              )}
                              
                              {day.afternoon_plan && (
                                <div className="bg-gray-800/50 p-3 rounded">
                                  <div className="text-orange-400 font-medium text-xs sm:text-sm mb-2 flex items-center gap-2">
                                    ☀️ <span>Afternoon Plan</span>
                                  </div>
                                  <div className="text-gray-300 text-xs sm:text-sm leading-relaxed">{day.afternoon_plan}</div>
                                </div>
                              )}
                              
                              {day.evening_plan && (
                                <div className="bg-gray-800/50 p-3 rounded">
                                  <div className="text-purple-400 font-medium text-xs sm:text-sm mb-2 flex items-center gap-2">
                                    🌙 <span>Evening Plan</span>
                                  </div>
                                  <div className="text-gray-300 text-xs sm:text-sm leading-relaxed">{day.evening_plan}</div>
                                </div>
                              )}
                            </div>
                            
                            {day.notes && (
                              <div className="mt-4 pt-3 border-t border-gray-600">
                                <label className="block text-xs text-gray-400 mb-1">Additional Notes</label>
                                <div className="text-xs sm:text-sm text-gray-300 italic">{day.notes}</div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-6 sm:py-8 text-gray-400 text-sm">
                        No daily plans added yet.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Food Plans Tab */}
          {activeTab === 'food' && trip.status !== 'completed' && (
            <FoodPlanTab tripId={id} allowExpenseEntry={trip.status === 'ongoing'} tripStatus={trip.status} />
          )}

          {/* Expenses Tab */}
          {activeTab === 'expenses' && trip.status === 'ongoing' && (
            <ExpenseTab tripId={id} participants={participants} editable={true} showMemberPayments={false} />
          )}

          {/* Trip Summary Tab */}
          {activeTab === 'summary' && trip.status === 'completed' && (
            <TripSummary tripId={id} />
          )}

          {/* Trip Media Tab */}
          {activeTab === 'media' && (
            <div>
              <div className="mb-8 bg-gray-800/50 border border-gray-700 rounded-lg p-6">
                <MemoriesTab tripId={id} isLeader={true} />
              </div>

              <div className="mt-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">Customer Reviews</h3>
                  <button
                    onClick={() => setShowAddReview(!showAddReview)}
                    className="btn-primary"
                  >
                    + Add Review
                  </button>
                </div>

                {showAddReview && (
                  <div className="mb-6 p-4 bg-gray-700/50 border border-gray-600 rounded-lg">
                    <h4 className="text-md font-medium mb-4">Add Customer Review</h4>
                    <form onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        const token = localStorage.getItem('token');
                        const response = await fetch(`/api/trips/${id}/reviews`, {
                          method: 'POST',
                          headers: { 
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                          },
                          body: JSON.stringify(reviewData)
                        });
                        if (response.ok) {
                          setShowAddReview(false);
                          setReviewData({ user_id: '', rating: 5, review: '' });
                          await fetchReviews();
                          success('Review added successfully');
                        }
                      } catch (err) {
                        setError('Error adding review: ' + err.message);
                      }
                    }} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <select
                          value={reviewData.user_id}
                          onChange={(e) => setReviewData({ ...reviewData, user_id: e.target.value })}
                          className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                          required
                        >
                          <option value="">Select Customer</option>
                          {participants.map((p) => (
                            <option key={p.user_id} value={p.user_id}>
                              {p.name} - {p.phone}
                            </option>
                          ))}
                        </select>
                        <select
                          value={reviewData.rating}
                          onChange={(e) => setReviewData({ ...reviewData, rating: parseInt(e.target.value) })}
                          className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                        >
                          <option value={5}>5 Stars - Excellent</option>
                          <option value={4}>4 Stars - Very Good</option>
                          <option value={3}>3 Stars - Good</option>
                          <option value={2}>2 Stars - Fair</option>
                          <option value={1}>1 Star - Poor</option>
                        </select>
                      </div>
                      <textarea
                        placeholder="Customer review and feedback (e.g. Great experience!)"
                        value={reviewData.review}
                        onChange={(e) => setReviewData({ ...reviewData, review: e.target.value })}
                        className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none w-full"
                        rows="3"
                        required
                      />
                      <div className="flex gap-2">
                        <button type="submit" className="px-4 py-2 bg-cuckoo-red hover:bg-red-700 text-white rounded-lg transition">
                          Add Review
                        </button>
                        <button type="button" onClick={() => setShowAddReview(false)} className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition">
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="bg-gray-700/50 border border-gray-600 rounded-lg p-4 relative">
                      <button
                        onClick={async () => {
                          if (await confirm('Delete this review?')) {
                            try {
                              const token = localStorage.getItem('token');
                              await fetch(`/api/trips/${id}/reviews/${review.id}`, {
                                method: 'DELETE',
                                headers: {
                                  'Authorization': `Bearer ${token}`
                                }
                              });
                              await fetchReviews();
                              success('Review deleted successfully');
                            } catch (err) {
                              console.error('Failed to delete review:', err);
                            }
                          }
                        }}
                        className="absolute top-2 right-2 text-red-400 hover:text-red-300"
                        title="Delete review"
                      >
                        <Trash2 size={16} />
                      </button>
                      <div className="flex items-center justify-between mb-2 pr-6">
                        <div className="font-semibold text-white">{review.user_name}</div>
                        <div className="flex items-center gap-1">
                          <div className="text-cuckoo-red text-lg">{'★'.repeat(review.rating)}</div>
                          <div className="text-gray-500 text-lg">{'☆'.repeat(5 - review.rating)}</div>
                          <span className="text-sm text-gray-400 ml-2">({review.rating}/5)</span>
                        </div>
                      </div>
                      <div className="text-gray-300">{review.review}</div>
                      <div className="text-xs text-gray-500 mt-2">
                        {formatDate(review.created_at)}
                      </div>
                    </div>
                  ))}
                </div>
                {reviews.length === 0 && (
                  <div className="text-center py-8 text-gray-400">
                    No reviews added yet.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Completion Wizard Modal */}
      {showCompletionWizard && emptyFields.length > 0 && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg border border-gray-700 max-w-md w-full p-6">
            <h3 className="text-xl font-semibold text-white mb-4">
              Complete Trip Setup
            </h3>
            
            <div className="mb-4">
              <div className="flex justify-between text-sm text-gray-400 mb-2">
                <span>Field {currentFieldIndex + 1} of {emptyFields.length}</span>
                <span>{Math.round((currentFieldIndex / emptyFields.length) * 100)}% reviewed</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-cuckoo-red h-2 rounded-full transition-all duration-300"
                  style={{ width: `${((currentFieldIndex + 1) / emptyFields.length) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="bg-gray-900/50 border border-gray-600 rounded-lg p-4 mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                {emptyFields[currentFieldIndex]?.label}
              </label>
              <p className="text-xs text-gray-400 mb-3">
                {emptyFields[currentFieldIndex]?.category === 'transport' 
                  ? 'Transport cost field' 
                  : 'Other expense field'}
              </p>
              <input
                type="number"
                step="0.01"
                min="0"
                defaultValue={emptyFields[currentFieldIndex]?.value || 0}
                onBlur={(e) => handleWizardFieldUpdate(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleWizardFieldUpdate(e.target.value);
                    handleWizardNext();
                  }
                }}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                placeholder="Enter amount (₹) - e.g. 1000"
                autoFocus
              />
              <p className="text-xs text-gray-500 mt-2">
                💡 Tip: Enter the amount or enter 0 if not applicable. Press Enter to save and continue.
              </p>
            </div>

            <div className="flex gap-3">
              {currentFieldIndex > 0 && (
                <button
                  onClick={handleWizardPrevious}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition"
                >
                  ← Prev
                </button>
              )}
              
              {currentFieldIndex < emptyFields.length - 1 ? (
                <>
                  <button
                    onClick={handleWizardSkip}
                    className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition"
                  >
                    Skip
                  </button>
                  <button
                    onClick={handleWizardNext}
                    className="flex-1 px-4 py-2 bg-cuckoo-red hover:bg-red-700 text-white rounded-lg transition"
                  >
                    Next →
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setShowCompletionWizard(false)}
                    className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition"
                    disabled={isUpdatingStatus}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleMarkComplete}
                    className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition font-semibold flex items-center justify-center gap-2"
                    disabled={isUpdatingStatus}
                  >
                    {isUpdatingStatus ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Completing...
                      </>
                    ) : (
                      <><CheckCircle className="w-4 h-4" /> Mark as Complete</>
                    )}
                  </button>
                </>
              )}
            </div>

            <button
              onClick={() => {
                setShowCompletionWizard(false);
                setPendingStatus(null);
              }}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </section>
  );
}