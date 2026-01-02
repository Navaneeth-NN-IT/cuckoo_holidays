import React, { useState, useEffect } from 'react';
import { Calculator, DollarSign, Users } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const ExpenseTab = ({ tripId, participants, showMemberPayments = true }) => {
  const { error: showError } = useToast();
  const [expenses, setExpenses] = useState({
    hotel_cost: '',
    driver_allowance: '',
    entry_ticket_cost: '',
    misc_cost: '',
    toll_fee: '',
    permit_charges: '',
    interstate_tax: '',
    acting_driver_allowance: '',
    parking_charges: '',
    police_checkpost_fee: ''
  });
  const [transport, setTransport] = useState(null);
  const [memberPayments, setMemberPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchExpenses();
    fetchTransportData();
    fetchMemberPayments();
    initializeMemberPayments();
  }, [tripId, participants]);

  const fetchExpenses = async () => {
    try {
      const response = await fetch(`/api/trips/${tripId}/expenses`);
      const result = await response.json();
      if (result.success && result.data) {
        setExpenses({
          hotel_cost: result.data.hotel_cost || '',
          driver_allowance: result.data.driver_allowance || '',
          entry_ticket_cost: result.data.entry_ticket_cost || '',
          misc_cost: result.data.misc_cost || '',
          toll_fee: result.data.toll_fee || '',
          permit_charges: result.data.permit_charges || '',
          interstate_tax: result.data.interstate_tax || '',
          acting_driver_allowance: result.data.acting_driver_allowance || '',
          parking_charges: result.data.parking_charges || '',
          police_checkpost_fee: result.data.police_checkpost_fee || ''
        });
      }
    } catch (error) {
      console.error('Error fetching expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTransportData = async () => {
    try {
      const response = await fetch(`/api/trips/${tripId}/transport`);
      const result = await response.json();
      if (result.success && result.data) {
        setTransport(result.data);
      }
    } catch (error) {
      console.error('Error fetching transport:', error);
    }
  };

  const fetchMemberPayments = async () => {
    try {
      const response = await fetch(`/api/trips/${tripId}/member-payments`);
      const result = await response.json();
      if (result.success) {
        setMemberPayments(result.data);
      }
    } catch (error) {
      console.error('Error fetching member payments:', error);
    }
  };

  const initializeMemberPayments = () => {
    if (participants && participants.length > 0 && memberPayments.length === 0) {
      const initialPayments = participants.map(participant => ({
        user_id: participant.user_id,
        name: participant.name,
        phone: participant.phone,
        amount_to_pay: '',
        amount_paid: '',
        payment_status: 'Pending'
      }));
      setMemberPayments(initialPayments);
    }
  };

  const handleExpenseSubmit = async (expensesData = null, e = null) => {
    if (e) e.preventDefault();
    setSaving(true);

    const dataToSave = expensesData || expenses;
    
    // Convert empty strings to 0 for numeric fields
    const sanitizedData = {
      ...dataToSave,
      // driver_allowance and acting_driver_allowance are now managed in TransportTab
      // We preserve their existing values if they are in dataToSave, or default to 0 if not present
      // But since we removed the inputs, we should ensure we don't accidentally overwrite them with 0 if we are just updating other fields
      // However, handleExpenseSubmit is called with updated state.
      // If we remove them from state, they might be sent as undefined.
      // Let's keep them in state but not render inputs.
      driver_allowance: dataToSave.driver_allowance || '0',
      misc_cost: dataToSave.misc_cost || '0',
      toll_fee: dataToSave.toll_fee || '0',
      permit_charges: dataToSave.permit_charges || '0',
      interstate_tax: dataToSave.interstate_tax || '0',
      acting_driver_allowance: dataToSave.acting_driver_allowance || '0',
      parking_charges: dataToSave.parking_charges || '0',
      police_checkpost_fee: dataToSave.police_checkpost_fee || '0'
    };
    
    try {
      const response = await fetch(`/api/trips/${tripId}/expenses`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sanitizedData)
      });

      const result = await response.json();
      if (result.success) {
        // Silent success for auto-save
      } else {
        console.error('Failed to update expenses:', result.error);
        showError(result.error || 'Failed to update expenses');
      }
    } catch (error) {
      console.error('Error updating expenses:', error);
      showError('Error updating expenses: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleMemberPaymentUpdate = async (userId, field, value) => {
    const updatedPayments = memberPayments.map(payment => 
      payment.user_id === userId ? { ...payment, [field]: value } : payment
    );
    setMemberPayments(updatedPayments);

    try {
      const payment = updatedPayments.find(p => p.user_id === userId);
      const response = await fetch(`/api/trips/${tripId}/member-payments`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          amount_to_pay: payment.amount_to_pay,
          amount_paid: payment.amount_paid,
          payment_status: payment.payment_status
        })
      });

      const result = await response.json();
      if (!result.success) {
        console.error('Failed to update member payment:', result.error);
      }
    } catch (error) {
      console.error('Error updating member payment:', error);
    }
  };

  const calculateTotals = () => {
    // Sum manual expenses (exclude any potential fuel_cost field)
    const manualTotal = Object.entries(expenses).reduce((total, [key, expense]) => {
      if (key === 'fuel_cost') return total;
      return total + (parseFloat(expense) || 0);
    }, 0);

    // Transport-derived costs
    const fuelCost = ((transport?.fuel_litres || 0) * (transport?.fuel_price_per_litre || 0));
    const rentCost = parseFloat(transport?.rent_cost || 0) || 0;
    const transportTotal = fuelCost + rentCost;

    return { manualTotal, fuelCost, rentCost, transportTotal, grandTotal: manualTotal + transportTotal };
  };

  const calculateMemberTotals = () => {
    const totalToPay = memberPayments.reduce((sum, payment) => sum + (parseFloat(payment.amount_to_pay) || 0), 0);
    const totalPaid = memberPayments.reduce((sum, payment) => sum + (parseFloat(payment.amount_paid) || 0), 0);
    return { totalToPay, totalPaid, balance: totalToPay - totalPaid };
  };

  if (loading) return <div className="p-4">Loading expenses...</div>;

  const memberTotals = calculateMemberTotals();
  const totals = calculateTotals();

  return (
    <div className="space-y-6">
      {/* Expense Management */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          Other Trip Expenses
        </h3>

        {/* Important Note About Expense Organization */}
        <div className="p-4 bg-blue-900/20 border border-blue-800 rounded-lg mb-6">
          <p className="text-blue-300 text-sm mb-2">
            <strong>ℹ️ Important:</strong> Costs are organized by section:
          </p>
          <ul className="text-blue-300 text-sm space-y-1 list-disc list-inside ml-2">
            <li><strong>Transport Tab:</strong> Fuel costs, vehicle rent, driver allowance, and acting driver allowance</li>
            <li><strong>Itinerary Tab:</strong> Entry ticket costs and activity costs</li>
            <li><strong>Hotels Tab:</strong> Accommodation charges</li>
            <li><strong>This Tab (Other Expenses):</strong> Food, tolls, permits, and miscellaneous costs</li>
          </ul>
        </div>

        {/* Important Note About Fuel Cost */}
        <div className="p-4 bg-green-900/20 border border-green-800 rounded-lg mb-6">
          <p className="text-green-300 text-sm">
            <strong>⛽ Fuel & Driver Costs:</strong> Fuel costs, Driver Allowance, and Acting Driver Allowance are managed in the <strong>Transport Tab</strong>.
            {transport && ` Current fuel cost: ₹${((transport.fuel_litres || 0) * (transport.fuel_price_per_litre || 0)).toLocaleString()}`}
          </p>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Driver Allowance moved to Transport Tab */}
            
            {/* Food Cost removed: managed via Food Plans module */}
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Miscellaneous (₹)</label>
              <input
                type="number"
                step="0.01"
                defaultValue={expenses.misc_cost}
                onBlur={async (e) => {
                  const value = e.target.value;
                  setExpenses(prev => {
                    const newExpenses = { ...prev, misc_cost: value };
                    handleExpenseSubmit(newExpenses);
                    return newExpenses;
                  });
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.target.blur();
                  }
                }}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                placeholder="0.00"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Toll Fee (₹)</label>
              <input
                type="number"
                step="0.01"
                defaultValue={expenses.toll_fee}
                onBlur={async (e) => {
                  const value = e.target.value;
                  setExpenses(prev => {
                    const newExpenses = { ...prev, toll_fee: value };
                    handleExpenseSubmit(newExpenses);
                    return newExpenses;
                  });
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.target.blur();
                  }
                }}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                placeholder="0.00"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Permit Charges (₹)</label>
              <input
                type="number"
                step="0.01"
                defaultValue={expenses.permit_charges}
                onBlur={async (e) => {
                  const value = e.target.value;
                  setExpenses(prev => {
                    const newExpenses = { ...prev, permit_charges: value };
                    handleExpenseSubmit(newExpenses);
                    return newExpenses;
                  });
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.target.blur();
                  }
                }}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                placeholder="0.00"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Interstate Tax (₹)</label>
              <input
                type="number"
                step="0.01"
                defaultValue={expenses.interstate_tax}
                onBlur={async (e) => {
                  const value = e.target.value;
                  setExpenses(prev => {
                    const newExpenses = { ...prev, interstate_tax: value };
                    handleExpenseSubmit(newExpenses);
                    return newExpenses;
                  });
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.target.blur();
                  }
                }}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                placeholder="0.00"
              />
            </div>
            
            {/* Acting Driver Allowance moved to Transport Tab */}
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Parking Charges (₹)</label>
              <input
                type="number"
                step="0.01"
                defaultValue={expenses.parking_charges}
                onBlur={async (e) => {
                  const value = e.target.value;
                  setExpenses(prev => {
                    const newExpenses = { ...prev, parking_charges: value };
                    handleExpenseSubmit(newExpenses);
                    return newExpenses;
                  });
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.target.blur();
                  }
                }}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                placeholder="0.00"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Police & Checkpost (₹)</label>
              <input
                type="number"
                step="0.01"
                defaultValue={expenses.police_checkpost_fee}
                onBlur={async (e) => {
                  const value = e.target.value;
                  setExpenses(prev => {
                    const newExpenses = { ...prev, police_checkpost_fee: value };
                    handleExpenseSubmit(newExpenses);
                    return newExpenses;
                  });
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.target.blur();
                  }
                }}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-cuckoo-red outline-none"
                placeholder="0.00"
              />
            </div>
          </div>
          
          <div className="flex items-center justify-between pt-4 border-t border-gray-600">
            <div className="text-white space-y-1">
              <div className="text-lg font-semibold">Other Expenses: ₹{totals.manualTotal.toLocaleString('en-IN')}</div>
              <div className="text-sm text-gray-300">Fuel (from Transport): ₹{totals.fuelCost.toLocaleString('en-IN')} • Rent: ₹{totals.rentCost.toLocaleString('en-IN')}</div>
              <div className="text-lg font-semibold">Total (incl. transport): ₹{totals.grandTotal.toLocaleString('en-IN')}</div>
              <div className="text-xs text-gray-400 mt-2">Note: Entry tickets, hotel charges, and activities are tracked in their respective tabs</div>
              <div className="text-xs text-green-400 mt-2">💾 Auto-saves when you tab out or press Enter</div>
            </div>
          </div>
        </div>
      </div>

      {/* Member Payment Management */}
      {showMemberPayments && (
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Users className="h-5 w-5" />
          Member Payments
        </h3>
        
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-700/50 border-b border-gray-600">
                <th className="text-left p-3">Member</th>
                <th className="text-left p-3">Amount to Pay (₹)</th>
                <th className="text-left p-3">Amount Paid (₹)</th>
                <th className="text-left p-3">Balance (₹)</th>
                <th className="text-left p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {memberPayments.map((payment) => (
                <tr key={payment.user_id} className="border-b border-gray-700">
                  <td className="p-3">
                    <div className="font-medium text-white">{payment.name}</div>
                    <div className="text-sm text-gray-400">{payment.phone}</div>
                  </td>
                  <td className="p-3">
                    <input
                      type="number"
                      step="0.01"
                      value={payment.amount_to_pay}
                      onChange={(e) => handleMemberPaymentUpdate(payment.user_id, 'amount_to_pay', e.target.value)}
                      className="w-24 bg-gray-700 text-white px-2 py-1 rounded border border-gray-600 focus:border-cuckoo-red outline-none"
                    />
                  </td>
                  <td className="p-3">
                    <input
                      type="number"
                      step="0.01"
                      value={payment.amount_paid}
                      onChange={(e) => handleMemberPaymentUpdate(payment.user_id, 'amount_paid', e.target.value)}
                      className="w-24 bg-gray-700 text-white px-2 py-1 rounded border border-gray-600 focus:border-cuckoo-red outline-none"
                    />
                  </td>
                  <td className="p-3">
                    <span className={`font-medium ${
                      ((parseFloat(payment.amount_to_pay) || 0) - (parseFloat(payment.amount_paid) || 0)) <= 0 
                        ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {((parseFloat(payment.amount_to_pay) || 0) - (parseFloat(payment.amount_paid) || 0)).toFixed(2)}
                    </span>
                  </td>
                  <td className="p-3">
                    <select
                      value={payment.payment_status}
                      onChange={(e) => handleMemberPaymentUpdate(payment.user_id, 'payment_status', e.target.value)}
                      className="bg-gray-700 text-white px-2 py-1 rounded border border-gray-600 focus:border-cuckoo-red outline-none text-sm"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Partial">Partial</option>
                      <option value="Paid">Paid</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden space-y-4">
          {memberPayments.map((payment) => (
            <div key={payment.user_id} className="bg-gray-700/50 border border-gray-600 rounded-lg p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="font-medium text-white">{payment.name}</div>
                  <div className="text-sm text-gray-400">{payment.phone}</div>
                </div>
                <select
                  value={payment.payment_status}
                  onChange={(e) => handleMemberPaymentUpdate(payment.user_id, 'payment_status', e.target.value)}
                  className="bg-gray-700 text-white px-2 py-1 rounded border border-gray-600 focus:border-cuckoo-red outline-none text-xs"
                >
                  <option value="Pending">Pending</option>
                  <option value="Partial">Partial</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">To Pay (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={payment.amount_to_pay}
                    onChange={(e) => handleMemberPaymentUpdate(payment.user_id, 'amount_to_pay', e.target.value)}
                    className="w-full bg-gray-800 text-white px-2 py-1 rounded border border-gray-600 focus:border-cuckoo-red outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Paid (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={payment.amount_paid}
                    onChange={(e) => handleMemberPaymentUpdate(payment.user_id, 'amount_paid', e.target.value)}
                    className="w-full bg-gray-800 text-white px-2 py-1 rounded border border-gray-600 focus:border-cuckoo-red outline-none text-sm"
                  />
                </div>
              </div>
              
              <div className="flex justify-between items-center pt-2 border-t border-gray-600">
                <span className="text-xs text-gray-400">Balance</span>
                <span className={`font-medium ${
                  ((parseFloat(payment.amount_to_pay) || 0) - (parseFloat(payment.amount_paid) || 0)) <= 0 
                    ? 'text-green-400' : 'text-red-400'
                }`}>
                  ₹{((parseFloat(payment.amount_to_pay) || 0) - (parseFloat(payment.amount_paid) || 0)).toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-4 p-4 bg-gray-700/50 rounded-lg">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-sm text-gray-400">Total to Collect</div>
              <div className="text-lg font-semibold text-white">₹{memberTotals.totalToPay.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-sm text-gray-400">Amount Collected</div>
              <div className="text-lg font-semibold text-green-400">₹{memberTotals.totalPaid.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-sm text-gray-400">Balance</div>
              <div className={`text-lg font-semibold ${memberTotals.balance <= 0 ? 'text-green-400' : 'text-red-400'}`}>
                ₹{memberTotals.balance.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>
      )}
    </div>
  );
};

export default ExpenseTab;