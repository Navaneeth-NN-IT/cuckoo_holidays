import React, { useState } from 'react';
import { Plus, Minus, MapPin, Star, Check, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const CustomPackageForm = ({ formData, setFormData, onSubmit, onCancel }) => {
  const { error: showError } = useToast();
  const [packageData, setPackageData] = useState({
    package_name: '',
    destination: '',
    package_type: 'Domestic',
    source_city: '',
    price_per_head: '',
    inclusions: [''],
    exclusions: [''],
    highlights: [''],
    notes: ''
  });

  const addField = (field) => {
    setPackageData(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  const removeField = (field, index) => {
    setPackageData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const updateField = (field, index, value) => {
    setPackageData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Create the custom package first
    try {
      const packageResponse = await fetch('/api/packages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...packageData,
          slug: packageData.package_name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          duration_days: Math.ceil((new Date(formData.end_date) - new Date(formData.start_date)) / (1000 * 60 * 60 * 24)) + 1,
          duration_nights: Math.ceil((new Date(formData.end_date) - new Date(formData.start_date)) / (1000 * 60 * 60 * 24)),
          minimum_pax: formData.group_size || 1,
          inclusions: packageData.inclusions.filter(i => i.trim()).join('\n'),
          exclusions: packageData.exclusions.filter(e => e.trim()).join('\n'),
          highlights: packageData.highlights.filter(h => h.trim()).join('\n'),
          type: 'custom',
          status: 'active'
        })
      });

      const packageResult = await packageResponse.json();
      
      if (packageResult.success) {
        // Now create the trip with the custom package
        const tripData = {
          ...formData,
          package_id: packageResult.data.id
        };
        
        await onSubmit(tripData);
      } else {
        throw new Error(packageResult.error || 'Failed to create custom package');
      }
    } catch (error) {
      console.error('Error creating custom package:', error);
      showError('Error creating custom package: ' + error.message);
    }
  };

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 mb-8">
      <h2 className="text-xl font-bold mb-6 text-white">Create Custom Package & Trip</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Package Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Package Name</label>
            <input
              type="text"
              value={packageData.package_name}
              onChange={(e) => setPackageData({ ...packageData, package_name: e.target.value })}
              className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
              placeholder="e.g., Goa Beach Adventure"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Destination</label>
            <input
              type="text"
              value={packageData.destination}
              onChange={(e) => setPackageData({ ...packageData, destination: e.target.value })}
              className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
              placeholder="e.g., Goa, India"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Package Type</label>
            <select
              value={packageData.package_type}
              onChange={(e) => setPackageData({ ...packageData, package_type: e.target.value })}
              className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
            >
              <option value="Domestic">Domestic</option>
              <option value="International">International</option>
              <option value="College Trip">College Trip</option>
              <option value="Corporate">Corporate</option>
              <option value="Adventure">Adventure</option>
              <option value="Pilgrimage">Pilgrimage</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Source City</label>
            <input
              type="text"
              value={packageData.source_city}
              onChange={(e) => setPackageData({ ...packageData, source_city: e.target.value })}
              className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
              placeholder="e.g., Mumbai"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Price Per Head (₹)</label>
            <input
              type="number"
              value={packageData.price_per_head}
              onChange={(e) => setPackageData({ ...packageData, price_per_head: e.target.value })}
              className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
              placeholder="15000"
              min="0"
              step="0.01"
            />
          </div>
        </div>

        {/* Trip Details */}
        <div className="border-t border-gray-600 pt-6">
          <h3 className="text-lg font-semibold text-white mb-4">Trip Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Trip Name</label>
              <input
                type="text"
                value={formData.trip_name}
                onChange={(e) => setFormData({ ...formData, trip_name: e.target.value })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                placeholder="e.g., Goa Trip - March 2024"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Group Size</label>
              <input
                type="number"
                value={formData.group_size}
                onChange={(e) => setFormData({ ...formData, group_size: Math.max(1, parseInt(e.target.value) || 1) })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                min="1"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Start Date</label>
              <input
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">End Date</label>
              <input
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Pickup Point</label>
              <input
                type="text"
                value={formData.pickup_point}
                onChange={(e) => setFormData({ ...formData, pickup_point: e.target.value })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                placeholder="e.g., Mumbai Central Station"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Drop Point</label>
              <input
                type="text"
                value={formData.drop_point}
                onChange={(e) => setFormData({ ...formData, drop_point: e.target.value })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                placeholder="e.g., Mumbai Central Station"
              />
            </div>
          </div>
        </div>

        {/* Package Details */}
        <div className="border-t border-gray-600 pt-6">
          <h3 className="text-lg font-semibold text-white mb-4">Package Details</h3>
          
          {/* Highlights */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-300">Highlights</label>
              <button
                type="button"
                onClick={() => addField('highlights')}
                className="flex items-center gap-1 text-sm text-cuckoo-red hover:text-red-400"
              >
                <Plus size={16} /> Add Highlight
              </button>
            </div>
            {packageData.highlights.map((highlight, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <Star size={16} className="text-yellow-400 mt-2 flex-shrink-0" />
                <input
                  type="text"
                  value={highlight}
                  onChange={(e) => updateField('highlights', index, e.target.value)}
                  className="flex-1 bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                  placeholder="e.g., Beautiful beaches and water sports"
                />
                {packageData.highlights.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeField('highlights', index)}
                    className="text-red-400 hover:text-red-300 p-2"
                  >
                    <Minus size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Inclusions */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-300">Inclusions</label>
              <button
                type="button"
                onClick={() => addField('inclusions')}
                className="flex items-center gap-1 text-sm text-green-400 hover:text-green-300"
              >
                <Plus size={16} /> Add Inclusion
              </button>
            </div>
            {packageData.inclusions.map((inclusion, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <Check size={16} className="text-green-400 mt-2 flex-shrink-0" />
                <input
                  type="text"
                  value={inclusion}
                  onChange={(e) => updateField('inclusions', index, e.target.value)}
                  className="flex-1 bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                  placeholder="e.g., Accommodation, Meals, Transportation"
                />
                {packageData.inclusions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeField('inclusions', index)}
                    className="text-red-400 hover:text-red-300 p-2"
                  >
                    <Minus size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Exclusions */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-300">Exclusions</label>
              <button
                type="button"
                onClick={() => addField('exclusions')}
                className="flex items-center gap-1 text-sm text-red-400 hover:text-red-300"
              >
                <Plus size={16} /> Add Exclusion
              </button>
            </div>
            {packageData.exclusions.map((exclusion, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <X size={16} className="text-red-400 mt-2 flex-shrink-0" />
                <input
                  type="text"
                  value={exclusion}
                  onChange={(e) => updateField('exclusions', index, e.target.value)}
                  className="flex-1 bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                  placeholder="e.g., Personal expenses, Travel insurance"
                />
                {packageData.exclusions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeField('exclusions', index)}
                    className="text-red-400 hover:text-red-300 p-2"
                  >
                    <Minus size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Additional Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
              rows="3"
              placeholder="Any additional information about the trip..."
            />
          </div>
        </div>

        {/* Cost Details */}
        <div className="border-t border-gray-600 pt-6">
          <h3 className="text-lg font-semibold text-white mb-4">Cost Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Total Package Cost (₹)</label>
              <input
                type="number"
                value={formData.total_package_cost}
                onChange={(e) => setFormData({ ...formData, total_package_cost: e.target.value })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                placeholder="Total cost for the group"
                min="0"
                step="0.01"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Amount Received (₹)</label>
              <input
                type="number"
                value={formData.amount_received}
                onChange={(e) => setFormData({ ...formData, amount_received: e.target.value })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                placeholder="Amount already received"
                min="0"
                step="0.01"
              />
            </div>
          </div>
          
          {formData.total_package_cost && formData.group_size && (
            <div className="mt-4 p-4 bg-gray-700/50 rounded-lg">
              <div className="text-sm text-gray-300">
                Cost per person: <span className="font-semibold text-cuckoo-red">
                  ₹{Math.round(formData.total_package_cost / formData.group_size).toLocaleString()}
                </span>
              </div>
              {formData.amount_received && (
                <div className="text-sm text-gray-300 mt-1">
                  Balance: <span className="font-semibold text-yellow-400">
                    ₹{(formData.total_package_cost - formData.amount_received).toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-6 border-t border-gray-600">
          <button
            type="submit"
            className="px-6 py-3 bg-cuckoo-red hover:bg-red-700 text-white rounded-lg transition font-medium"
          >
            Create Custom Package & Trip
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition font-medium"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default CustomPackageForm;