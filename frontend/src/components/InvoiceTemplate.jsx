import React, { forwardRef } from 'react';
import { formatDate } from '../utils/dateUtils';

const InvoiceTemplate = forwardRef(({ trip, user, date = new Date() }, ref) => {
  return (
    <div 
      ref={ref} 
      className="w-[794px] min-h-[1123px] bg-white text-black p-12 font-sans relative"
      style={{ width: '794px', minHeight: '1123px' }}
    >
      {/* Header with Logo */}
      <div className="flex justify-between items-start mb-12 border-b-2 border-cuckoo-red pb-8">
        <div className="flex items-center gap-4">
          <img src="/logo.png" alt="Cuckoo Holidays" className="w-24 h-24 object-contain" />
          <div>
            <h1 className="text-4xl font-serif font-bold text-black mb-1">CUCKOO</h1>
            <p className="text-gray-600 text-sm tracking-widest uppercase">Holidays</p>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-5xl font-bold text-gray-200">INVOICE</h2>
          <p className="text-gray-600 font-medium mt-2">#{trip.trip_code}-{date.getFullYear()}</p>
          <p className="text-gray-500 text-sm mt-1">Date: {formatDate(date)}</p>
        </div>
      </div>

      {/* Addresses */}
      <div className="flex justify-between mb-16">
        <div>
          <h3 className="text-gray-500 text-xs uppercase tracking-widest mb-4 font-bold">From</h3>
          <div className="text-black font-bold text-lg mb-1">Cuckoo Holidays</div>
          <div className="text-gray-600 text-sm leading-relaxed">
            9/2, Maharaja Nagar, Phase 2 Extension<br />
            Balaji Nagar, Civil Aerodrome Post<br />
            Kalapatti Road, Coimbatore – 641014<br />
            cuckooholidayz@gmail.com<br />
            +91 73738 25020
          </div>
        </div>
        <div className="text-right">
          <h3 className="text-gray-500 text-xs uppercase tracking-widest mb-4 font-bold">Bill To</h3>
          <div className="text-black font-bold text-lg mb-1">{user?.name || 'Trip Leader'}</div>
          <div className="text-gray-600 text-sm leading-relaxed">
            {user?.role === 'admin' ? 'Administrator' : 'Trip Leader'}<br />
            {user?.phone || ''}<br />
            {user?.email || ''}
          </div>
        </div>
      </div>

      {/* Trip Details Box */}
      <div className="bg-gray-50 rounded-lg p-6 mb-12 border border-gray-200">
        <h3 className="text-cuckoo-red font-bold uppercase text-sm mb-4 border-b border-gray-200 pb-2">Trip Details</h3>
        <div className="grid grid-cols-2 gap-8">
          <div>
            <span className="text-gray-500 text-xs uppercase block mb-1 font-semibold">Trip Name</span>
            <span className="text-black font-bold text-lg">{trip.trip_name}</span>
          </div>
          <div>
            <span className="text-gray-500 text-xs uppercase block mb-1 font-semibold">Destination</span>
            <span className="text-black font-bold text-lg">{trip.destination}</span>
          </div>
          <div>
            <span className="text-gray-500 text-xs uppercase block mb-1 font-semibold">Dates</span>
            <span className="text-gray-800 font-medium">{formatDate(trip.start_date)} - {formatDate(trip.end_date)}</span>
          </div>
          <div>
            <span className="text-gray-500 text-xs uppercase block mb-1 font-semibold">Group Size</span>
            <span className="text-gray-800 font-medium">{trip.group_size} Travelers</span>
          </div>
        </div>
      </div>

      {/* Payment Table */}
      <table className="w-full mb-12">
        <thead>
          <tr className="border-b-2 border-black">
            <th className="text-left py-4 text-gray-600 text-sm uppercase tracking-widest font-bold">Description</th>
            <th className="text-right py-4 text-gray-600 text-sm uppercase tracking-widest font-bold">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-gray-200">
            <td className="py-6 text-black font-medium">
              Trip Settlement Payment
              <div className="text-gray-500 text-sm mt-1">Total payment received for Trip #{trip.trip_code}</div>
            </td>
            <td className="py-6 text-right text-black font-bold text-xl">₹{Number(trip.amount_received || 0).toLocaleString()}</td>
          </tr>
        </tbody>
      </table>

      {/* Total Section */}
      <div className="flex justify-end mb-20">
        <div className="w-64">
          <div className="flex justify-between py-3 border-b border-gray-200">
            <span className="text-gray-600 font-medium">Subtotal</span>
            <span className="text-black font-medium">₹{Number(trip.amount_received || 0).toLocaleString()}</span>
          </div>
          <div className="flex justify-between py-4">
            <span className="text-black font-bold text-lg">Total Paid</span>
            <span className="text-cuckoo-red font-bold text-2xl">₹{Number(trip.amount_received || 0).toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-12 left-12 right-12 text-center border-t border-gray-200 pt-8">
        <p className="text-gray-500 text-sm mb-2">Thank you for choosing Cuckoo Holidays!</p>
        <p className="text-gray-400 text-xs">This is a computer-generated invoice and does not require a physical signature.</p>
      </div>
    </div>
  );
});

export default InvoiceTemplate;
