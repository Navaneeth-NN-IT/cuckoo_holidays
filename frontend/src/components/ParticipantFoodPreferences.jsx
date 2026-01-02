import React, { useState, useEffect } from 'react';
import { useToast } from '../context/ToastContext';

const ParticipantFoodPreferences = ({ tripId, userId, userName }) => {
  const { error: showError } = useToast();
  const [foodPlans, setFoodPlans] = useState([]);
  const [preferences, setPreferences] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchFoodPlans();
    fetchPreferences();
  }, [tripId, userId]);

  const fetchFoodPlans = async () => {
    try {
      const response = await fetch(`/api/trips/${tripId}/food-plans`);
      const data = await response.json();
      if (data.success) {
        setFoodPlans(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching food plans:', error);
    }
  };

  const fetchPreferences = async () => {
    try {
      const response = await fetch(`/api/trips/${tripId}/food-preferences/${userId}`);
      const data = await response.json();
      if (data.success) {
        const prefs = {};
        data.data.forEach(pref => {
          prefs[pref.food_plan_id] = pref.preference;
        });
        setPreferences(prefs);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching preferences:', error);
      setLoading(false);
    }
  };

  const handlePreferenceChange = async (foodPlanId, value) => {
    const updatedPrefs = { ...preferences, [foodPlanId]: value };
    setPreferences(updatedPrefs);

    // Auto-save
    setSaving(true);
    try {
      const response = await fetch(`/api/trips/${tripId}/food-preferences/${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          food_plan_id: foodPlanId,
          preference: value
        })
      });

      const data = await response.json();
      if (!data.success) {
        showError('Failed to save preference');
      }
    } catch (error) {
      console.error('Error saving preference:', error);
      showError('Error saving preference');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-gray-400">Loading preferences...</div>;
  }

  if (foodPlans.length === 0) {
    return (
      <div className="bg-gray-700 rounded-lg p-4">
        <p className="text-gray-400 text-center">No food plans created yet. Admin needs to create food plans first.</p>
      </div>
    );
  }

  const groupedByDay = foodPlans.reduce((acc, plan) => {
    if (!acc[plan.day_number]) acc[plan.day_number] = [];
    acc[plan.day_number].push(plan);
    return acc;
  }, {});

  const getMealIcon = (mealType) => {
    switch(mealType) {
      case 'breakfast': return '🍳';
      case 'lunch': return '🍽️';
      case 'dinner': return '🌙';
      case 'snacks': return '🍴';
      default: return '🍴';
    }
  };

  return (
    <div className="bg-gray-700 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-white">{userName}'s Food Preferences</h4>
        {saving && <span className="text-sm text-yellow-400">Saving...</span>}
      </div>
      
      <div className="space-y-4">
        {Object.keys(groupedByDay).sort((a, b) => a - b).map(day => (
          <div key={day} className="bg-gray-800 rounded-lg p-3">
            <h5 className="text-white font-medium mb-3">Day {day}</h5>
            <div className="space-y-2">
              {groupedByDay[day]
                .sort((a, b) => {
                  const order = { breakfast: 1, lunch: 2, snacks: 3, dinner: 4 };
                  return order[a.meal_type] - order[b.meal_type];
                })
                .map(plan => (
                  <div key={plan.id} className="bg-gray-700 rounded p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xl">{getMealIcon(plan.meal_type)}</span>
                          <span className="text-white font-medium capitalize">{plan.meal_type}</span>
                          {plan.time && <span className="text-gray-400 text-sm">• {plan.time}</span>}
                        </div>
                        {plan.location && (
                          <p className="text-gray-400 text-sm">📍 {plan.location}</p>
                        )}
                        {plan.meal_description && (
                          <p className="text-gray-500 text-xs">{plan.meal_description}</p>
                        )}
                      </div>
                      <select
                        value={preferences[plan.id] || 'none'}
                        onChange={(e) => handlePreferenceChange(plan.id, e.target.value)}
                        className="bg-gray-600 text-white px-3 py-2 rounded border border-gray-500 focus:border-cuckoo-red outline-none text-sm ml-3"
                      >
                        <option value="none">Not taking</option>
                        <option value="veg">Vegetarian</option>
                        <option value="non-veg">Non-Veg</option>
                      </select>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ParticipantFoodPreferences;
