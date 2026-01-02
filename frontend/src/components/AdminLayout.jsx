import React, { useState } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  Car, 
  UserCog, 
  CarFront, 
  Bus, 
  Star, 
  Image, 
  Menu, 
  X,
  LogOut,
  Home,
  Calendar,
  DollarSign,
  FileText,
  MessageSquare
} from 'lucide-react';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { logout } = useAuth();
  const location = useLocation();

  const navigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Finance', href: '/admin/finance', icon: DollarSign },
    { name: 'Trip Planning', href: '/admin/trip-planning', icon: Calendar },
    { name: 'Packages', href: '/admin/packages', icon: Package },
    { name: 'Vehicle Owners', href: '/admin/vehicle-owners', icon: Users },
    { name: 'Vehicles', href: '/admin/vehicles', icon: Car },
    { name: 'Drivers', href: '/admin/drivers', icon: UserCog },
    { name: 'Acting Drivers', href: '/admin/acting-drivers', icon: CarFront },
    { name: 'Trips', href: '/admin/trips', icon: Bus },
    { name: 'Gallery', href: '/admin/gallery', icon: Image },
    { name: 'Reviews', href: '/admin/reviews', icon: Star },
    { name: 'Contact Inquiries', href: '/admin/contacts', icon: MessageSquare },
    { name: 'Narrative Content', href: '/admin/narrative', icon: FileText },
    { name: 'Hero Section', href: '/admin/hero', icon: Image },
  ];

  const isActive = (path) => {
    if (path === '/admin' && location.pathname !== '/admin') return false;
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-gray-900 flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`
          fixed lg:sticky top-0 h-screen inset-y-0 left-0 z-50 w-64 bg-gray-800 border-r border-gray-700 
          transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          flex flex-col
        `}
      >
        <div className="h-16 flex items-center px-6 border-b border-gray-700">
           <div className="flex items-center gap-3">
             <img src="/logo.png" alt="Cuckoo" className="h-8 w-auto object-contain" />
             <span className="text-xl font-bold text-white tracking-wider">ADMIN</span>
           </div>
           <button 
              onClick={() => setSidebarOpen(false)}
              className="ml-auto lg:hidden text-gray-400 hover:text-white"
            >
              <X size={24} />
            </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3">
          <ul className="space-y-2">
            {navigation.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.name}>
                  <Link
                    to={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`
                      flex items-center p-3 rounded-lg transition-colors duration-200
                      ${active 
                        ? 'bg-cuckoo-red text-white shadow-lg' 
                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                      }
                    `}
                  >
                    <item.icon className={`w-5 h-5 min-w-[1.25rem] ${active ? 'text-white' : 'text-gray-400 group-hover:text-white'}`} />
                    <span className="ml-3 font-medium">{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-8 pt-8 border-t border-gray-700 space-y-2">
             <Link
                to="/"
                className="flex items-center p-3 rounded-lg text-gray-300 hover:bg-gray-700 hover:text-white transition-colors duration-200"
             >
                <Home className="w-5 h-5 min-w-[1.25rem] text-gray-400 group-hover:text-white" />
                <span className="ml-3 font-medium">Back to Site</span>
             </Link>
             <button
                onClick={logout}
                className="w-full flex items-center p-3 rounded-lg text-gray-300 hover:bg-gray-700 hover:text-white transition-colors duration-200"
             >
                <LogOut className="w-5 h-5 min-w-[1.25rem] text-gray-400 group-hover:text-white" />
                <span className="ml-3 font-medium">Logout</span>
             </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile Header for Sidebar Toggle */}
        <div className="lg:hidden bg-gray-800 border-b border-gray-700 p-4 flex items-center">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 mr-4"
          >
            <Menu size={24} />
          </button>
          <span className="text-lg font-semibold text-white">Admin Panel</span>
        </div>

        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

