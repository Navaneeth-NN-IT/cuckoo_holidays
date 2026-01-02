import React, { useState, useEffect } from 'react';
import { Phone, MapPin, Calendar, Trash2, CheckCircle, Clock, XCircle, MessageSquare, Search, Filter } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';
import { formatDate } from '../utils/dateUtils';

export default function AdminContacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const { success, error: showError } = useToast();
  const { confirm } = useConfirm();

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/contacts', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setContacts(data.data || []);
      }
    } catch (err) {
      showError('Failed to fetch contacts');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/contacts/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        setContacts(contacts.map(c => c.id === id ? { ...c, status: newStatus } : c));
        success('Status updated');
      }
    } catch (err) {
      showError('Failed to update status');
    }
  };

  const deleteContact = async (id) => {
    const confirmed = await confirm({
      title: 'Delete Contact',
      message: 'Are you sure you want to delete this contact inquiry?',
      confirmText: 'Delete',
      cancelText: 'Cancel'
    });
    
    if (!confirmed) return;
    
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/contacts/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setContacts(contacts.filter(c => c.id !== id));
        success('Contact deleted');
      }
    } catch (err) {
      showError('Failed to delete contact');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'contacted': return 'bg-blue-900/50 text-blue-300 border-blue-700';
      case 'converted': return 'bg-green-900/50 text-green-300 border-green-700';
      case 'closed': return 'bg-gray-700/50 text-gray-400 border-gray-600';
      default: return 'bg-yellow-900/50 text-yellow-300 border-yellow-700';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'contacted': return <MessageSquare className="w-3 h-3" />;
      case 'converted': return <CheckCircle className="w-3 h-3" />;
      case 'closed': return <XCircle className="w-3 h-3" />;
      default: return <Clock className="w-3 h-3" />;
    }
  };

  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = 
      contact.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.phone?.includes(searchTerm) ||
      contact.destination?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || (contact.status || 'new') === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: contacts.length,
    new: contacts.filter(c => !c.status || c.status === 'new').length,
    contacted: contacts.filter(c => c.status === 'contacted').length,
    converted: contacts.filter(c => c.status === 'converted').length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-cuckoo-red"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-white">Contact Inquiries</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2 sm:gap-4">
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-2 sm:p-4">
          <div className="text-xl sm:text-2xl font-bold text-white">{stats.total}</div>
          <div className="text-[10px] sm:text-sm text-gray-400">Total</div>
        </div>
        <div className="bg-yellow-900/20 border border-yellow-700/50 rounded-lg p-2 sm:p-4">
          <div className="text-xl sm:text-2xl font-bold text-yellow-400">{stats.new}</div>
          <div className="text-[10px] sm:text-sm text-yellow-300/70">New</div>
        </div>
        <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-2 sm:p-4">
          <div className="text-xl sm:text-2xl font-bold text-blue-400">{stats.contacted}</div>
          <div className="text-[10px] sm:text-sm text-blue-300/70">Contacted</div>
        </div>
        <div className="bg-green-900/20 border border-green-700/50 rounded-lg p-2 sm:p-4">
          <div className="text-xl sm:text-2xl font-bold text-green-400">{stats.converted}</div>
          <div className="text-[10px] sm:text-sm text-green-300/70">Converted</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 sm:pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-cuckoo-red"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cuckoo-red"
          >
            <option value="all">All Status</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="converted">Converted</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {/* Contacts List */}
      {filteredContacts.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No contact inquiries found</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filteredContacts.map((contact) => (
            <div key={contact.id} className="bg-gray-800 border border-gray-700 rounded-lg p-3 sm:p-4 hover:border-gray-600 transition">
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="text-base sm:text-lg font-semibold text-white truncate">{contact.name}</h3>
                      <span className={`text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full border flex items-center gap-1 flex-shrink-0 ${getStatusColor(contact.status || 'new')}`}>
                        {getStatusIcon(contact.status || 'new')}
                        <span className="hidden sm:inline">{(contact.status || 'new').charAt(0).toUpperCase() + (contact.status || 'new').slice(1)}</span>
                      </span>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 sm:gap-4 text-xs sm:text-sm text-gray-400">
                      <a href={`tel:${contact.phone}`} className="flex items-center gap-1 hover:text-cuckoo-red transition">
                        <Phone className="w-3 h-3 sm:w-4 sm:h-4" />
                        {contact.phone}
                      </a>
                      {contact.destination && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 sm:w-4 sm:h-4" />
                          <span className="truncate max-w-[100px] sm:max-w-none">{contact.destination}</span>
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <button
                    onClick={() => deleteContact(contact.id)}
                    className="p-1.5 sm:p-2 text-red-400 hover:text-red-300 hover:bg-red-900/30 rounded transition flex-shrink-0"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-700">
                  <div className="text-[10px] sm:text-xs text-gray-500">
                    {contact.created_at ? new Date(contact.created_at).toLocaleDateString('en-IN') : ''}
                  </div>
                  <select
                    value={contact.status || 'new'}
                    onChange={(e) => updateStatus(contact.id, e.target.value)}
                    className="bg-gray-700 border border-gray-600 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-cuckoo-red"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="converted">Converted</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
