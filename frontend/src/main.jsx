import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './styles/index.css'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import { ConfirmProvider } from './context/ConfirmContext'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { HelmetProvider } from 'react-helmet-async'
import AOS from 'aos'
import 'aos/dist/aos.css'

// Initialize AOS
if (typeof window !== 'undefined'){
  AOS.init({
    once: true,
    duration: 1000,
    easing: 'ease-out-cubic',
    offset: 50,
    delay: 50,
  })
}

// Intercept fetch to add Authorization header
const originalFetch = window.fetch;
window.fetch = async (...args) => {
  const [resource, config] = args;
  const token = localStorage.getItem('token');
  
  let newConfig = config || {};
  
  // Handle Headers object or plain object
  let headers = newConfig.headers || {};
  if (token) {
    if (headers instanceof Headers) {
      headers.append('Authorization', `Bearer ${token}`);
    } else {
      headers = { ...headers, 'Authorization': `Bearer ${token}` };
    }
  }
  newConfig.headers = headers;
  
  const response = await originalFetch(resource, newConfig);
  
  // Handle 401 Unauthorized (Token expired or invalid)
  if (response.status === 401) {
    // Only redirect if we have a token (to avoid loops on public pages)
    if (token) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('role');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
  }
  
  return response;
};

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HelmetProvider>
      <GoogleOAuthProvider clientId="743411156986-0i70ngscmhmf7ei4i549aarqsg4p90tt.apps.googleusercontent.com">
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <AuthProvider>
            <ToastProvider>
              <ConfirmProvider>
                <App />
              </ConfirmProvider>
            </ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      </GoogleOAuthProvider>
    </HelmetProvider>
  </React.StrictMode>
)
