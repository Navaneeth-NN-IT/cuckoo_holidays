import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Package, Users, Car, UserCog, CarFront, Bus, Star, Image, Database, Download, Cloud, CheckCircle, AlertCircle, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useConfirm } from '../context/ConfirmContext'
import { useToast } from '../context/ToastContext'
import TripsAnalytics from '../components/TripsAnalytics'

export default function AdminDashboard(){
  const { logout } = useAuth();
  const { confirm } = useConfirm();
  const { success } = useToast();
  const [backupLoading, setBackupLoading] = useState(false);
  const [backupMessage, setBackupMessage] = useState('');
  const [backupResult, setBackupResult] = useState(null); // { success: boolean, message: string }
  const [trips, setTrips] = useState([]);

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('/api/trips', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setTrips(data.data);
        }
      }
    } catch (err) {
      console.error('Fetch error:', err);
    }
  };

  const handleBackup = async () => {
    if (!await confirm('Are you sure you want to start a full system backup? This process includes database and all media files and may take several minutes.', 'Start System Backup')) return;
    
    setBackupLoading(true);
    setBackupMessage('Initializing backup process...');
    setBackupResult(null);
    
    try {
      const token = localStorage.getItem('token');
      setBackupMessage('Archiving database and files...');
      
      const response = await fetch('/api/backup', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      const data = await response.json();
      
      if (data.success) {
        setBackupResult({ success: true, message: data.message });
        success('System backup completed successfully');
        // Trigger download if local file returned
        if (data.local_path) {
           // Optional: Auto-download
           // window.location.href = data.local_path;
        }
      } else {
        setBackupResult({ success: false, message: data.error || 'Backup failed' });
      }
    } catch (err) {
      setBackupResult({ success: false, message: err.message });
    } finally {
      setBackupLoading(false);
    }
  };

  const cards = [
    {
      title: 'Gallery',
      description: 'Manage gallery photos and videos',
      link: '/admin/gallery',
      icon: <Image className="w-8 h-8" />,
      color: 'from-pink-600 to-pink-800'
    },
    {
      title: 'Packages',
      description: 'Create and manage tour packages',
      link: '/admin/packages',
      icon: <Package className="w-8 h-8" />,
      color: 'from-blue-600 to-blue-800'
    },
    {
      title: 'Vehicle Owners',
      description: 'Manage vehicle owners and companies',
      link: '/admin/vehicle-owners',
      icon: <Users className="w-8 h-8" />,
      color: 'from-indigo-600 to-indigo-800'
    },
    {
      title: 'Vehicles',
      description: 'Manage fleet vehicles and their status',
      link: '/admin/vehicles',
      icon: <Car className="w-8 h-8" />,
      color: 'from-purple-600 to-purple-800'
    },
    {
      title: 'Drivers',
      description: 'Manage drivers and licenses',
      link: '/admin/drivers',
      icon: <UserCog className="w-8 h-8" />,
      color: 'from-cyan-600 to-cyan-800'
    },
    {
      title: 'Acting Drivers',
      description: 'Manage acting/backup drivers',
      link: '/admin/acting-drivers',
      icon: <CarFront className="w-8 h-8" />,
      color: 'from-teal-600 to-teal-800'
    },
    {
      title: 'Trips',
      description: 'Manage ongoing and completed trips',
      link: '/admin/trips',
      icon: <Bus className="w-8 h-8" />,
      color: 'from-green-600 to-green-800'
    },
    {
      title: 'Reviews',
      description: 'Manage customer reviews',
      link: '/admin/reviews',
      icon: <Star className="w-8 h-8" />,
      color: 'from-yellow-600 to-yellow-800'
    }
  ]

  return (
    <section className="py-8 md:py-12 relative">
      {/* Backup Progress Overlay */}
      {backupLoading && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md">
          <div className="text-center max-w-md w-full p-8 bg-gray-800 rounded-2xl border border-gray-700 shadow-2xl mx-4">
            <div className="relative w-24 h-24 mx-auto mb-8">
               <div className="absolute inset-0 border-4 border-gray-700 rounded-full"></div>
               <div className="absolute inset-0 border-4 border-cuckoo-red rounded-full border-t-transparent animate-spin"></div>
               <div className="absolute inset-0 flex items-center justify-center">
                 <Database className="text-gray-400 animate-pulse" size={32} />
               </div>
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">System Backup in Progress</h3>
            <p className="text-gray-400 mb-8">Please wait while we securely archive your database and media files. Do not close this window.</p>
            
            <div className="w-full bg-gray-700 rounded-full h-1.5 overflow-hidden mb-4">
              <div className="h-full bg-gradient-to-r from-cuckoo-red to-red-500 animate-shimmer w-full"></div> 
            </div>
            <p className="text-sm text-cuckoo-red font-mono animate-pulse">{backupMessage}</p>
          </div>
        </div>
      )}

      {/* Backup Result Modal */}
      {backupResult && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-gray-800 rounded-2xl border border-gray-700 shadow-2xl max-w-md w-full overflow-hidden animate-fade-in-up">
            <div className={`p-6 flex flex-col items-center text-center ${backupResult.success ? 'bg-green-900/20' : 'bg-red-900/20'}`}>
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${backupResult.success ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                {backupResult.success ? <CheckCircle size={32} /> : <AlertCircle size={32} />}
              </div>
              <h3 className="text-xl font-bold text-white mb-2">
                {backupResult.success ? 'Backup Successful' : 'Backup Failed'}
              </h3>
              <p className="text-gray-300 mb-6">
                {backupResult.message}
              </p>
              <button 
                onClick={() => setBackupResult(null)}
                className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition font-medium w-full"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
          <div>
            <h2 className="text-cuckoo-red font-bold tracking-widest uppercase mb-2 text-xs sm:text-sm">Admin</h2>
            <h3 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-white">Dashboard</h3>
          </div>
          <button 
            onClick={handleBackup}
            disabled={backupLoading}
            className="group flex items-center gap-3 px-4 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-xl border border-gray-700 hover:border-cuckoo-red/50 transition-all shadow-lg hover:shadow-cuckoo-red/10 w-full md:w-auto"
          >
            <div className="p-2 bg-gray-700 rounded-lg group-hover:bg-cuckoo-red group-hover:text-white transition-colors">
              <Database size={20} />
            </div>
            <div className="text-left">
              <div className="text-xs text-gray-400 uppercase tracking-wider font-bold">System</div>
              <div className="font-bold text-sm sm:text-base">Backup Now</div>
            </div>
          </button>
        </div>
        
        <TripsAnalytics trips={trips} />
      </div>
    </section>
  )
}
