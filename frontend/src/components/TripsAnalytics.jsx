import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, DollarSign, Users, CheckCircle, Zap, Calendar } from 'lucide-react';

const TripsAnalytics = ({ trips }) => {
  const [analytics, setAnalytics] = useState({
    totalTrips: 0,
    completedTrips: 0,
    ongoingTrips: 0,
    scheduledTrips: 0,
    totalRevenue: 0,
    totalExpenses: 0,
    totalProfit: 0,
    totalParticipants: 0,
    expenseBreakdown: {},
    averageProfit: 0,
    profitMargin: 0
  });

  useEffect(() => {
    calculateAnalytics();
  }, [trips]);

  const calculateAnalytics = async () => {
    try {
      // Filter for completed trips only
      const completedTripsList = trips.filter(t => t.status === 'completed');

      // Fetch detailed data for completed trips only
      const promises = completedTripsList.map(trip => 
        fetch(`/api/trips/${trip.id}/expenses/summary`).then(r => r.json())
      );
      
      const results = await Promise.all(promises);
      const validResults = results.filter(r => r.success);

      let totalRevenue = 0;
      let totalExpenses = 0;
      let totalProfit = 0;
      let totalParticipants = 0;
      let expenseBreakdown = {
        hotel_cost: 0,
        fuel_cost: 0,
        driver_allowance: 0,
        food_cost: 0,
        entry_ticket_cost: 0,
        misc_cost: 0,
        toll_fee: 0,
        permit_charges: 0,
        interstate_tax: 0,
        acting_driver_allowance: 0,
        parking_charges: 0,
        police_checkpost_fee: 0
      };

      validResults.forEach(result => {
        const data = result.data;
        totalRevenue += parseFloat(data.total_package_cost || 0);
        totalExpenses += parseFloat(data.total_expense || 0);
        totalProfit += parseFloat(data.profit || 0);
        totalParticipants += parseInt(data.participant_count || 0);

        // Accumulate expenses
        Object.keys(expenseBreakdown).forEach(key => {
          expenseBreakdown[key] += parseFloat(data[key] || 0);
        });
      });

      const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

      setAnalytics({
        totalTrips: trips.length,
        completedTrips: trips.filter(t => t.status === 'completed').length,
        ongoingTrips: trips.filter(t => t.status === 'ongoing').length,
        scheduledTrips: trips.filter(t => t.status === 'scheduled').length,
        totalRevenue,
        totalExpenses,
        totalProfit,
        totalParticipants,
        expenseBreakdown,
        averageProfit: completedTripsList.length > 0 ? totalProfit / completedTripsList.length : 0,
        profitMargin: profitMargin.toFixed(2)
      });
    } catch (error) {
      console.error('Error calculating analytics:', error);
    }
  };

  const getExpenseData = () => {
    const expenses = analytics.expenseBreakdown;
    return Object.entries(expenses)
      .filter(([_, value]) => value > 0)
      .map(([key, value]) => ({
        name: formatExpenseName(key),
        value: parseFloat(value.toFixed(2))
      }))
      .sort((a, b) => b.value - a.value);
  };

  const formatExpenseName = (key) => {
    const names = {
      hotel_cost: 'Accommodation',
      fuel_cost: 'Fuel',
      driver_allowance: 'Driver Allowance',
      food_cost: 'Food',
      entry_ticket_cost: 'Entry Tickets',
      misc_cost: 'Miscellaneous',
      toll_fee: 'Toll Fees',
      permit_charges: 'Permits',
      interstate_tax: 'Interstate Tax',
      acting_driver_allowance: 'Acting Driver',
      parking_charges: 'Parking',
      police_checkpost_fee: 'Police & Checkpost'
    };
    return names[key] || key;
  };

  const expenseData = getExpenseData();
  const colors = ['#dc2626', '#ea580c', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e', '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9', '#3b82f6'];

  return (
    <div className="space-y-8 mb-8">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-900/20 to-blue-900/5 border border-blue-800/30 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-400 text-sm font-medium">Total Trips</p>
              <p className="text-3xl font-bold text-white mt-2">{analytics.totalTrips}</p>
            </div>
            <Users className="w-12 h-12 text-blue-400/30" />
          </div>
          <div className="mt-4 space-y-1 text-xs text-blue-300">
            <div className="flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Completed: <span className="font-semibold">{analytics.completedTrips}</span></div>
            <div className="flex items-center gap-1"><Zap className="w-3 h-3" /> Ongoing: <span className="font-semibold">{analytics.ongoingTrips}</span></div>
            <div className="flex items-center gap-1"><Calendar className="w-3 h-3" /> Scheduled: <span className="font-semibold">{analytics.scheduledTrips}</span></div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-900/20 to-green-900/5 border border-green-800/30 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-400 text-sm font-medium">Total Profit</p>
              <p className="text-3xl font-bold text-white mt-2">₹{analytics.totalProfit.toLocaleString('en-IN', {maximumFractionDigits: 0})}</p>
            </div>
            <TrendingUp className="w-12 h-12 text-green-400/30" />
          </div>
          <div className="mt-4 space-y-1 text-xs text-green-300">
            <div>Profit Margin: <span className="font-semibold">{analytics.profitMargin}%</span></div>
            <div>Avg Profit/Trip: <span className="font-semibold">₹{analytics.averageProfit.toLocaleString('en-IN', {maximumFractionDigits: 0})}</span></div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-900/20 to-orange-900/5 border border-orange-800/30 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-400 text-sm font-medium">Total Expenses</p>
              <p className="text-3xl font-bold text-white mt-2">₹{analytics.totalExpenses.toLocaleString('en-IN', {maximumFractionDigits: 0})}</p>
            </div>
            <DollarSign className="w-12 h-12 text-orange-400/30" />
          </div>
          <div className="mt-4 space-y-1 text-xs text-orange-300">
            <div>Revenue: <span className="font-semibold">₹{analytics.totalRevenue.toLocaleString('en-IN', {maximumFractionDigits: 0})}</span></div>
            <div>Expense %: <span className="font-semibold">{((analytics.totalExpenses / analytics.totalRevenue) * 100).toFixed(1)}%</span></div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-900/20 to-purple-900/5 border border-purple-800/30 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-400 text-sm font-medium">Total Participants</p>
              <p className="text-3xl font-bold text-white mt-2">{analytics.totalParticipants}</p>
            </div>
            <Users className="w-12 h-12 text-purple-400/30" />
          </div>
          <div className="mt-4 space-y-1 text-xs text-purple-300">
            <div>Avg Group Size: <span className="font-semibold">{(analytics.totalParticipants / (analytics.totalTrips || 1)).toFixed(1)}</span></div>
            <div>Revenue/Person: <span className="font-semibold">₹{((analytics.totalRevenue || 0) / (analytics.totalParticipants || 1)).toLocaleString('en-IN', {maximumFractionDigits: 0})}</span></div>
          </div>
        </div>
      </div>

      {/* Expense Breakdown Pie Chart */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-cuckoo-red" />
          Expense Breakdown Analysis
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Pie Chart */}
          <div className="lg:col-span-1 flex items-center justify-center">
            <svg viewBox="0 0 200 200" className="w-full max-w-xs">
              {expenseData.length > 0 ? (
                <>
                  {expenseData.map((item, index) => {
                    const total = expenseData.reduce((sum, d) => sum + d.value, 0);
                    const percentage = (item.value / total) * 100;
                    
                    // Calculate pie slice
                    let prevAngle = 0;
                    for (let i = 0; i < index; i++) {
                      prevAngle += (expenseData[i].value / total) * 360;
                    }
                    
                    const startAngle = prevAngle;
                    const endAngle = prevAngle + (percentage * 3.6);
                    const largeArc = percentage > 50 ? 1 : 0;
                    
                    const startX = 100 + 80 * Math.cos((startAngle - 90) * Math.PI / 180);
                    const startY = 100 + 80 * Math.sin((startAngle - 90) * Math.PI / 180);
                    const endX = 100 + 80 * Math.cos((endAngle - 90) * Math.PI / 180);
                    const endY = 100 + 80 * Math.sin((endAngle - 90) * Math.PI / 180);
                    
                    const pathData = [
                      `M 100 100`,
                      `L ${startX} ${startY}`,
                      `A 80 80 0 ${largeArc} 1 ${endX} ${endY}`,
                      'Z'
                    ].join(' ');
                    
                    return (
                      <path
                        key={index}
                        d={pathData}
                        fill={colors[index % colors.length]}
                        stroke="#111"
                        strokeWidth="1"
                        className="hover:opacity-80 transition-opacity"
                      />
                    );
                  })}
                </>
              ) : (
                <text x="100" y="100" textAnchor="middle" fill="#999">No expenses</text>
              )}
            </svg>
          </div>

          {/* Legend and Details */}
          <div className="lg:col-span-2 space-y-3 max-h-96 overflow-y-auto">
            {expenseData.map((item, index) => {
              const total = expenseData.reduce((sum, d) => sum + d.value, 0);
              const percentage = ((item.value / total) * 100).toFixed(1);
              
              return (
                <div key={index} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-700/30 transition-colors">
                  <div
                    className="w-4 h-4 rounded-full flex-shrink-0"
                    style={{ backgroundColor: colors[index % colors.length] }}
                  ></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white">{item.name}</p>
                    <p className="text-xs text-gray-400">₹{item.value.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-white">{percentage}%</p>
                  </div>
                </div>
              );
            })}
            {expenseData.length === 0 && (
              <p className="text-center text-gray-400 py-8">No expense data available</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TripsAnalytics;
