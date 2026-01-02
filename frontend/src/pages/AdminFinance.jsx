import React, { useState, useEffect, useRef } from 'react';
import { Search, Download, FileText, DollarSign, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/dateUtils';
import InvoiceTemplate from '../components/InvoiceTemplate';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function AdminFinance() {
  const { logout } = useAuth();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Invoice Generation State
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [selectedTripLeader, setSelectedTripLeader] = useState(null);
  const [isGeneratingInvoice, setIsGeneratingInvoice] = useState(false);
  const invoiceRef = useRef(null);

  useEffect(() => {
    fetchTrips();
  }, []);

  // Effect to trigger download once selectedTrip is set and rendered
  useEffect(() => {
    if (selectedTrip && selectedTripLeader && isGeneratingInvoice) {
      generatePDF();
    }
  }, [selectedTrip, selectedTripLeader, isGeneratingInvoice]);

  const fetchTrips = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('/api/trips', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setTrips(data.data);
      }
    } catch (err) {
      console.error('Error fetching trips:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadInvoice = async (trip) => {
    try {
      setIsGeneratingInvoice(true);
      // 1. Fetch full trip details to get the leader
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/trips/${trip.id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (data.success) {
        const fullTrip = data.data;
        // Find leader
        const leader = fullTrip.participants?.find(p => p.role_in_trip === 'leader') || fullTrip.participants?.[0];
        
        setSelectedTrip(fullTrip);
        setSelectedTripLeader(leader || { name: 'Unknown', email: '', phone: '' });
      }
    } catch (err) {
      console.error('Error fetching trip details:', err);
      setIsGeneratingInvoice(false);
    }
  };

  const generatePDF = async () => {
    if (!invoiceRef.current) return;

    try {
      const canvas = await html2canvas(invoiceRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Invoice_${selectedTrip.trip_code}.pdf`);
    } catch (err) {
      console.error('Error generating PDF:', err);
    } finally {
      setIsGeneratingInvoice(false);
      setSelectedTrip(null);
      setSelectedTripLeader(null);
    }
  };

  const filteredTrips = trips.filter(trip => 
    trip.trip_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    trip.trip_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (trip.package_name && trip.package_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Financial Overview</h1>
          <p className="text-gray-400">Track payments and generate invoices</p>
        </div>
        
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search trips..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cuckoo-red w-64"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-900/50 border-b border-gray-700">
                <th className="p-4 text-gray-400 font-medium uppercase text-xs tracking-wider">Trip Details</th>
                <th className="p-4 text-gray-400 font-medium uppercase text-xs tracking-wider">Package</th>
                <th className="p-4 text-gray-400 font-medium uppercase text-xs tracking-wider">Dates</th>
                <th className="p-4 text-gray-400 font-medium uppercase text-xs tracking-wider text-right">Total Cost</th>
                <th className="p-4 text-gray-400 font-medium uppercase text-xs tracking-wider text-right">Collected</th>
                <th className="p-4 text-gray-400 font-medium uppercase text-xs tracking-wider text-center">Status</th>
                <th className="p-4 text-gray-400 font-medium uppercase text-xs tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-gray-400">Loading financial data...</td>
                </tr>
              ) : filteredTrips.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-gray-400">No trips found matching your search.</td>
                </tr>
              ) : (
                filteredTrips.map((trip) => (
                  <tr key={trip.id} className="hover:bg-gray-700/50 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-white">{trip.trip_name}</div>
                      <div className="text-xs text-cuckoo-red font-mono mt-1">{trip.trip_code}</div>
                    </td>
                    <td className="p-4 text-gray-300">
                      {trip.package_name || 'Custom Trip'}
                    </td>
                    <td className="p-4 text-gray-300 text-sm">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        {formatDate(trip.start_date)}
                      </div>
                    </td>
                    <td className="p-4 text-right font-mono text-gray-300">
                      ₹{Number(trip.total_package_cost || 0).toLocaleString()}
                    </td>
                    <td className="p-4 text-right">
                      <span className={`font-mono font-bold ${
                        Number(trip.amount_received) >= Number(trip.total_package_cost) 
                          ? 'text-green-400' 
                          : 'text-yellow-400'
                      }`}>
                        ₹{Number(trip.amount_received || 0).toLocaleString()}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                        trip.status === 'completed' ? 'bg-green-900/30 text-green-400 border border-green-900' :
                        trip.status === 'ongoing' ? 'bg-blue-900/30 text-blue-400 border border-blue-900' :
                        'bg-gray-700 text-gray-300'
                      }`}>
                        {trip.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDownloadInvoice(trip)}
                        disabled={isGeneratingInvoice}
                        className="p-2 text-gray-400 hover:text-white hover:bg-gray-600 rounded-lg transition-colors disabled:opacity-50"
                        title="Download Invoice"
                      >
                        {isGeneratingInvoice && selectedTrip?.id === trip.id ? (
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        ) : (
                          <Download className="w-5 h-5" />
                        )}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Hidden Invoice Template for Generation */}
      {selectedTrip && selectedTripLeader && (
        <div style={{ position: 'absolute', top: '-9999px', left: '-9999px' }}>
          <InvoiceTemplate 
            ref={invoiceRef} 
            trip={selectedTrip} 
            user={selectedTripLeader} 
          />
        </div>
      )}
    </div>
  );
}
