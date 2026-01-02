import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Header(){
  const { role, loginAs, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(()=>{
    // simple body scroll lock while mobile menu is open
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return ()=>{ document.body.style.overflow = '' }
  }, [mobileOpen])

  return (
    <header className={`fixed w-full z-50 transition-colors duration-300 ${mobileOpen ? 'bg-gray-950' : 'glass-nav backdrop-blur-md'} nav-font border-b border-white/10`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center gap-3 group relative z-50">
            <img src="/logo.png" alt="Cuckoo Holidays" className="h-16 md:h-24 w-auto group-hover:scale-105 transition-transform duration-300" />
          </Link>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:block">
            <ul className="flex items-center gap-6 uppercase tracking-widest text-sm font-medium">
              {['Home', 'Packages', 'Trips', 'Gallery', 'Services', 'Contact'].map((item) => (
                <li key={item}>
                  <Link 
                    to={item === 'Home' ? '/' : `/${item.toLowerCase()}`} 
                    className="hover:text-cuckoo-red transition-colors duration-300 relative after:content-[''] after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-0.5 after:bg-cuckoo-red after:transition-all after:duration-300 hover:after:w-full"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center gap-4">
            {role === 'guest' && (
              <>
                <Link to="/login" className="px-5 py-2 bg-gray-900/80 hover:bg-gray-800 text-white rounded-full transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5">Sign In</Link>
                <Link to="/register" className="btn-primary hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">Sign Up</Link>
              </>
            )}

            {role === 'user' && (
              <>
                <Link to="/my-trips" className="px-4 py-2 bg-gray-900/80 hover:bg-gray-800 rounded-full transition-all">My Trips</Link>
                <Link to="/join-trip" className="px-4 py-2 bg-cuckoo-red hover:bg-red-700 rounded-full transition-all shadow-md hover:shadow-red-900/20">Join Trip</Link>
                <Link to="/dashboard" className="px-4 py-2 bg-gray-900/80 hover:bg-gray-800 rounded-full transition-all">Dashboard</Link>
                <button onClick={logout} className="px-4 py-2 border border-gray-700 rounded-full text-sm hover:bg-white/5 transition-colors">Logout</button>
              </>
            )}

            {role === 'admin' && (
              <>
                <Link to="/admin" className="px-4 py-2 bg-gray-900 rounded-full hover:bg-gray-800 transition-all">Admin Dashboard</Link>
                <button onClick={logout} className="px-4 py-2 border border-gray-700 rounded-full text-sm hover:bg-white/5 transition-colors">Logout</button>
              </>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <div className="md:hidden z-50">
            <button
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={()=>setMobileOpen(v=>!v)}
              className={`p-3 rounded-full focus:outline-none group transition-colors duration-300 ${mobileOpen ? 'bg-gray-800 text-white' : 'bg-gray-900/50 text-gray-200 hover:bg-gray-800'}`}
            >
              <div className="w-6 h-5 flex flex-col justify-between relative">
                <span className={`w-full h-0.5 bg-white rounded-full transition-all duration-300 ease-in-out origin-right ${mobileOpen ? '-rotate-45 -translate-y-[2px] -translate-x-[2px] w-full' : ''}`}></span>
                <span className={`w-3/4 h-0.5 bg-cuckoo-red rounded-full transition-all duration-300 ease-in-out ml-auto ${mobileOpen ? 'opacity-0' : 'opacity-100'}`}></span>
                <span className={`w-full h-0.5 bg-white rounded-full transition-all duration-300 ease-in-out origin-right ${mobileOpen ? 'rotate-45 translate-y-[2px] -translate-x-[2px] w-full' : ''}`}></span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Full Screen Menu */}
      <div 
        className={`fixed inset-0 bg-gray-950 z-40 md:hidden transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${
          mobileOpen ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full pointer-events-none'
        }`}
      >
        <div className="flex flex-col h-full pt-28 pb-8 px-6">
          
          {/* Mobile Nav Links */}
          <nav className="flex-1 flex flex-col items-center justify-center space-y-6">
            {['Home', 'Packages', 'Trips', 'Gallery', 'Services', 'Contact'].map((item, idx) => (
              <Link 
                key={item}
                to={item === 'Home' ? '/' : `/${item.toLowerCase()}`} 
                onClick={()=>setMobileOpen(false)} 
                className={`text-2xl font-light tracking-[0.2em] uppercase hover:text-cuckoo-red transition-all duration-500 transform ${mobileOpen ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}
                style={{ transitionDelay: `${100 + (idx * 50)}ms` }}
              >
                {item}
              </Link>
            ))}
          </nav>

          {/* Mobile Auth Buttons */}
          <div className={`mt-8 flex flex-col gap-4 w-full max-w-xs mx-auto transition-all duration-700 delay-300 transform ${mobileOpen ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
            {role === 'guest' && (
              <>
                <Link to="/login" onClick={()=>setMobileOpen(false)} className="px-6 py-3 bg-gray-800 rounded-full text-lg hover:bg-gray-700 transition-colors flex items-center justify-center">Sign In</Link>
                <Link to="/register" onClick={()=>setMobileOpen(false)} className="btn-primary text-lg py-3 justify-center w-full">Sign Up</Link>
              </>
            )}

            {role === 'user' && (
              <>
                <Link to="/my-trips" onClick={()=>setMobileOpen(false)} className="px-6 py-3 bg-gray-800 rounded-full hover:bg-gray-700 flex items-center justify-center">My Trips</Link>
                <Link to="/join-trip" onClick={()=>setMobileOpen(false)} className="px-6 py-3 bg-cuckoo-red rounded-full hover:bg-red-700 flex items-center justify-center">Join Trip</Link>
                <Link to="/dashboard" onClick={()=>setMobileOpen(false)} className="px-6 py-3 bg-gray-800 rounded-full hover:bg-gray-700 flex items-center justify-center">Dashboard</Link>
                <button onClick={()=>{ logout(); setMobileOpen(false) }} className="px-6 py-3 border border-gray-700 rounded-full hover:bg-white/5 flex items-center justify-center w-full">Logout</button>
              </>
            )}

            {role === 'admin' && (
              <>
                <Link to="/admin" onClick={()=>setMobileOpen(false)} className="px-6 py-3 bg-gray-800 rounded-full hover:bg-gray-700 flex items-center justify-center">Admin Dashboard</Link>
                <button onClick={()=>{ logout(); setMobileOpen(false) }} className="px-6 py-3 border border-gray-700 rounded-full hover:bg-white/5 flex items-center justify-center w-full">Logout</button>
              </>
            )}
          </div>

          {/* Bottom Logo */}
          <div className={`mt-auto pt-12 flex flex-col items-center justify-center transition-all duration-1000 delay-500 transform ${mobileOpen ? 'opacity-60 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <img src="/logo.png" alt="Cuckoo Holidays" className="h-16 w-auto mb-3 grayscale opacity-80" />
            <span className="text-[10px] tracking-[0.4em] text-gray-400 uppercase">Cuckoo Holidays</span>
          </div>
        </div>
      </div>
    </header>
  )
}
