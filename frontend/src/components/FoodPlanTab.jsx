import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { useToast } from '../context/ToastContext';
import { Edit2, Trash2, Coffee, Utensils, Moon, Cookie, RefreshCw } from 'lucide-react';

const FoodPlanTab = ({ tripId, tripStatus }) => {
  const { error: showError } = useToast();
  const [foodPlans, setFoodPlans] = useState([]);
  const [participantCounts, setParticipantCounts] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    day_number: 1,
    meal_type: 'breakfast',
    meal_description: '',
    expense_amount: '',
    location: '',
    time: '',
    notes: ''
  });

  useEffect(() => {
    fetchFoodPlans();
    fetchParticipantCounts();
  }, [tripId]);

  const fetchFoodPlans = async () => {
    try {
      const response = await fetch(`/api/trips/${tripId}/food-plans`);
      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error('Food plans JSON parse error:', e, text);
        setFoodPlans([]);
        return;
      }
      if (data && data.success) {
        setFoodPlans(data.data || []);
      } else {
        console.error('Food plans API error:', data?.error || 'Unknown error');
        setFoodPlans([]);
      }
    } catch (error) {
      console.error('Error fetching food plans:', error);
      setFoodPlans([]);
    }
  };

  const fetchParticipantCounts = async () => {
    try {
      const response = await fetch(`/api/trips/${tripId}/food-preferences`);
      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error('Food preferences JSON parse error:', e, text);
        setParticipantCounts({});
        return;
      }
      if (data && data.success) {
        setParticipantCounts(data.data || {});
      } else {
        console.error('Food preferences API error:', data?.error || 'Unknown error');
        setParticipantCounts({});
      }
    } catch (error) {
      console.error('Error fetching participant counts:', error);
      setParticipantCounts({});
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const url = editingId 
        ? `/api/trips/${tripId}/food-plans/${editingId}`
        : `/api/trips/${tripId}/food-plans`;
      // Build payload: on create, exclude expense_amount so it can be added later
      const payload = editingId
        ? { ...formData }
        : {
            day_number: formData.day_number,
            meal_type: formData.meal_type,
            meal_description: formData.meal_description || '',
            location: formData.location || '',
            time: formData.time || '',
            notes: formData.notes || ''
          };
      
      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (data.success) {
        await fetchFoodPlans();
        await fetchParticipantCounts();
        closeModal();
      } else {
        showError(data.error || 'Failed to save food plan');
      }
    } catch (error) {
      console.error('Error saving food plan:', error);
      showError('Error saving food plan');
    }
  };

  const handleDelete = async (planId) => {
    if (!confirm('Are you sure you want to delete this meal plan?')) return;
    
    try {
      const response = await fetch(`/api/trips/${tripId}/food-plans/${planId}`, {
        method: 'DELETE'
      });
      
      const data = await response.json();
      if (data.success) {
        fetchFoodPlans();
      } else {
        showError(data.error || 'Failed to delete food plan');
      }
    } catch (error) {
      console.error('Error deleting food plan:', error);
      showError('Error deleting food plan');
    }
  };



  const openCreateModal = () => {
    setFormData({
      day_number: 1,
      meal_type: 'breakfast',
      meal_description: '',
      expense_amount: '',
      location: '',
      time: '',
      notes: ''
    });
    setEditingId(null);
    setIsModalOpen(true);
  };

  const openEditModal = (plan) => {
    setFormData({
      day_number: plan.day_number,
      meal_type: plan.meal_type,
      meal_description: plan.meal_description || '',
      expense_amount: plan.expense_amount || '',
      location: plan.location || '',
      time: plan.time || '',
      notes: plan.notes || ''
    });
    setEditingId(plan.id);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const resetForm = () => {
    setFormData({
      day_number: 1,
      meal_type: 'breakfast',
      meal_description: '',
      expense_amount: '',
      location: '',
      time: '',
      notes: ''
    });
    setEditingId(null);
    setIsModalOpen(false);
  };

  const sortedPlans = [...foodPlans].sort((a, b) => {
    if (a.day_number !== b.day_number) return a.day_number - b.day_number;
    const order = { breakfast: 1, lunch: 2, snacks: 3, dinner: 4 };
    return (order[a.meal_type] || 99) - (order[b.meal_type] || 99);
  });

  const getMealIcon = (mealType) => {
    switch(mealType) {
      case 'breakfast': return <Coffee size={20} className="text-orange-400" />;
      case 'lunch': return <Utensils size={20} className="text-yellow-400" />;
      case 'dinner': return <Moon size={20} className="text-indigo-400" />;
      default: return <Cookie size={20} className="text-pink-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button 
          onClick={() => { fetchFoodPlans(); fetchParticipantCounts(); }}
          className="text-sm text-cuckoo-red hover:text-red-400 flex items-center gap-1"
        >
          <RefreshCw size={16} /> Refresh Data
        </button>
      </div>

      {foodPlans.length === 0 && (
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700 text-gray-300">
          No food plans found for this trip. If you recently updated meal expenses via the wizard, try refreshing.
        </div>
      )}
      {/* Participant Counts Summary - Per Food Plan */}
      {Object.keys(participantCounts).length > 0 && (
        <div className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700 mb-8">
          <div className="p-4 bg-gray-900/50 border-b border-gray-700">
            <h3 className="text-xl font-bold text-white">Participant Selections</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-900/30 text-gray-400 border-b border-gray-700">
                  <th className="p-4 font-medium">Day</th>
                  <th className="p-4 font-medium">Meal</th>
                  <th className="p-4 font-medium">Time</th>
                  <th className="p-4 font-medium">Description</th>
                  <th className="p-4 font-medium text-center">Veg</th>
                  <th className="p-4 font-medium text-center">Non-Veg</th>
                  <th className="p-4 font-medium text-center">Total</th>
                </tr>
              </thead>
              <tbody>
                {Object.keys(participantCounts).sort((a, b) => a - b).map(day => (
                  participantCounts[day].map((plan, idx) => (
                    <tr key={`${day}-${idx}`} className="border-b border-gray-700 hover:bg-gray-700/30 transition-colors">
                      <td className="p-4 text-white font-medium">Day {day}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          {getMealIcon(plan.meal_type)}
                          <span className="text-white capitalize">{plan.meal_type}</span>
                        </div>
                      </td>
                      <td className="p-4 text-gray-300">{plan.time || '-'}</td>
                      <td className="p-4">
                        <div className="text-gray-300">{plan.meal_description || '-'}</div>
                        {plan.location && <div className="text-xs text-gray-500 mt-1">📍 {plan.location}</div>}
                      </td>
                      <td className="p-4 text-center">
                        <span className="inline-block px-3 py-1 bg-green-900/30 text-green-400 rounded-lg font-bold">
                          {plan.veg_count || 0}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <span className="inline-block px-3 py-1 bg-red-900/30 text-red-400 rounded-lg font-bold">
                          {plan.nonveg_count || 0}
                        </span>
                      </td>
                      <td className="p-4 text-center text-white font-bold">
                        {(plan.veg_count || 0) + (plan.nonveg_count || 0)}
                      </td>
                    </tr>
                  ))
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Food Plan Button */}
      <button
        onClick={openCreateModal}
        className="bg-cuckoo-red text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors"
      >
        + Add Meal Plan
      </button>

      {/* Modal for Add/Edit Form */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingId ? 'Edit Meal Plan' : 'Add Meal Plan'}
        width="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Day Number</label>
                <input
                  type="number"
                  min="1"
                  value={formData.day_number}
                  onChange={(e) => setFormData({ ...formData, day_number: e.target.value })}
                  className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Meal Type</label>
                <select
                  value={formData.meal_type}
                  onChange={(e) => setFormData({ ...formData, meal_type: e.target.value })}
                  className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                  required
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                  <option value="snacks">Snacks</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Time</label>
                <input
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                />
              </div>
              {editingId && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Expense Amount (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.expense_amount}
                    onChange={(e) => setFormData({ ...formData, expense_amount: e.target.value })}
                    disabled={tripStatus !== 'ongoing'}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                    placeholder="0.00"
                  />
                </div>
              )}

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Location/Restaurant</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                  placeholder="Restaurant or venue name"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Meal Description</label>
                <textarea
                  value={formData.meal_description}
                  onChange={(e) => setFormData({ ...formData, meal_description: e.target.value })}
                  className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                  rows="2"
                  placeholder="Describe the meal items..."
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                  rows="2"
                  placeholder="Any additional notes..."
                />
              </div>
            </div>

          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={closeModal}
              className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-cuckoo-red text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              {editingId ? 'Update' : 'Add'} Meal Plan
            </button>
          </div>
        </form>
      </Modal>

      {/* Food Plans List */}
      {sortedPlans.length === 0 ? (
        <div className="bg-gray-800 rounded-lg p-8 text-center">
          <p className="text-gray-400">No meal plans added yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Desktop Table View */}
          <div className="hidden md:block bg-gray-800 rounded-lg overflow-hidden border border-gray-700">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-900/50 text-gray-400 border-b border-gray-700">
                    <th className="p-4 font-medium">Day</th>
                    <th className="p-4 font-medium">Meal</th>
                    <th className="p-4 font-medium">Time</th>
                    <th className="p-4 font-medium">Description</th>
                    <th className="p-4 font-medium">Location</th>
                    <th className="p-4 font-medium">Expense</th>
                    <th className="p-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedPlans.map((plan) => (
                    <tr key={plan.id} className="border-b border-gray-700 hover:bg-gray-700/30 transition-colors">
                      <td className="p-4 text-white font-medium">Day {plan.day_number}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          {getMealIcon(plan.meal_type)}
                          <span className="text-white capitalize">{plan.meal_type}</span>
                        </div>
                      </td>
                      <td className="p-4 text-gray-300">{plan.time || '-'}</td>
                      <td className="p-4">
                        <div className="text-gray-300">{plan.meal_description || '-'}</div>
                        {plan.notes && <div className="text-xs text-gray-500 mt-1 italic">{plan.notes}</div>}
                      </td>
                      <td className="p-4 text-gray-300">{plan.location || '-'}</td>
                      <td className="p-4 text-cuckoo-red font-medium">
                        {plan.expense_amount ? `₹${parseFloat(plan.expense_amount).toFixed(2)}` : '-'}
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => openEditModal(plan)}
                            className="p-2 text-blue-400 hover:bg-blue-900/30 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(plan.id)}
                            className="p-2 text-red-400 hover:bg-red-900/30 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden grid grid-cols-1 gap-4">
            {sortedPlans.map((plan) => (
              <div key={plan.id} className="bg-gray-800 border border-gray-700 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2">
                    <span className="bg-gray-700 text-white text-xs px-2 py-1 rounded">Day {plan.day_number}</span>
                    <div className="flex items-center gap-1 text-cuckoo-red">
                      {getMealIcon(plan.meal_type)}
                      <span className="capitalize font-medium">{plan.meal_type}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditModal(plan)}
                      className="p-1.5 text-blue-400 hover:bg-blue-900/30 rounded-lg transition-colors"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(plan.id)}
                      className="p-1.5 text-red-400 hover:bg-red-900/30 rounded-lg transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                
                <div className="space-y-2 text-sm">
                  {plan.time && (
                    <div className="text-gray-400">
                      <span className="text-gray-500">Time:</span> {plan.time}
                    </div>
                  )}
                  {plan.location && (
                    <div className="text-gray-400">
                      <span className="text-gray-500">Location:</span> {plan.location}
                    </div>
                  )}
                  <div className="text-gray-300">
                    {plan.meal_description || <span className="text-gray-500 italic">No description</span>}
                  </div>
                  {plan.notes && (
                    <div className="text-xs text-gray-500 italic border-t border-gray-700 pt-2 mt-2">
                      {plan.notes}
                    </div>
                  )}
                  {plan.expense_amount && (
                    <div className="text-right font-medium text-cuckoo-red mt-2">
                      ₹{parseFloat(plan.expense_amount).toFixed(2)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FoodPlanTab;
