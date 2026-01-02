import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { GoogleLogin } from '@react-oauth/google'

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    termsAccepted: false
  })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login, loginAsAdmin, loginAs, user, role } = useAuth()
  const { success, error: toastError } = useToast()

  useEffect(() => {
    if (user) {
      navigate(role === 'admin' ? '/admin' : '/dashboard')
    }
  }, [user, role, navigate])

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setFormData({
      ...formData,
      [e.target.name]: value
    })
  }

  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true)
    try {
      const response = await fetch('/api/auth/google-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: credentialResponse.credential
        })
      })

      const data = await response.json()

      if (data.success) {
        success('Login successful')
        login(data.data, data.token)
      } else {
        toastError(data.error || 'Google login failed')
      }
    } catch (err) {
      toastError('Error during Google login: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleError = () => {
    toastError('Google Login Failed')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validate form
    if (!formData.name || !formData.email || !formData.password) {
      toastError('Name, email, and password are required')
      return
    }

    if (formData.name.trim().length < 2) {
      toastError('Name must be at least 2 characters')
      return
    }

    if (formData.password.length < 8) {
      toastError('Password must be at least 8 characters')
      return
    }
    
    if (!/[0-9]/.test(formData.password)) {
      toastError('Password must contain at least one number')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      toastError('Passwords do not match')
      return
    }

    if (!formData.termsAccepted) {
      toastError('You must agree to the Terms and Conditions')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone || undefined,
          email: formData.email,
          password: formData.password
        })
      })

      const data = await response.json()

      if (data.success) {
        success(data.message)
        // Redirect to login after registration
        setTimeout(() => {
          navigate('/login')
        }, 1500)
      } else {
        toastError(data.error || 'Registration failed')
      }
    } catch (err) {
      toastError('Error during registration: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="pb-24 pt-8">
      <div className="max-w-md mx-auto px-4">
        <h2 className="text-cuckoo-red font-bold tracking-widest uppercase mb-2">Create Account</h2>
        <h3 className="text-3xl font-serif font-bold text-white mb-8">Join Cuckoo Holidays</h3>

        <div className="mb-6 p-4 bg-gray-900/50 border border-gray-700 rounded-lg">
          <p className="text-sm text-gray-300">
            Create your account to get started. Once registered, your admin will assign you to trips and set your role as either a team leader or member.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-bold text-gray-300 mb-2">Full Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-cuckoo-red text-white"
              disabled={loading}
              required
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-bold text-gray-300 mb-2">Email *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="your.email@example.com"
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-cuckoo-red text-white"
              disabled={loading}
              required
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-bold text-gray-300 mb-2">Phone Number (Optional)</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+91 73738 25020"
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-cuckoo-red text-white"
              disabled={loading}
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-bold text-gray-300 mb-2">Password *</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a secure password"
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-cuckoo-red text-white"
              disabled={loading}
              required
            />
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-bold text-gray-300 mb-2">Confirm Password *</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-cuckoo-red text-white"
              disabled={loading}
              required
            />
          </div>

          {/* Terms and Conditions */}
          <div className="flex items-start gap-3">
            <div className="flex items-center h-5">
              <input
                id="termsAccepted"
                name="termsAccepted"
                type="checkbox"
                checked={formData.termsAccepted}
                onChange={handleChange}
                className="w-4 h-4 border border-gray-600 rounded bg-gray-700 focus:ring-3 focus:ring-cuckoo-red/50 text-cuckoo-red"
                required
              />
            </div>
            <label htmlFor="termsAccepted" className="text-sm text-gray-300">
              I agree to the <a href="/terms" target="_blank" className="text-cuckoo-red hover:underline">Terms and Conditions</a>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-cuckoo-red hover:bg-red-700 text-white font-bold rounded-lg uppercase tracking-widest transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-700"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-black text-gray-400">Or continue with</span>
            </div>
          </div>

          <div className="mt-6 flex justify-center">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              theme="filled_black"
              shape="pill"
            />
          </div>
        </div>

        {/* Login Link */}
        <p className="mt-6 text-center text-gray-400">
          Already have an account?{' '}
          <button
            onClick={() => navigate('/login')}
            className="text-cuckoo-red hover:underline font-bold"
          >
            Sign In
          </button>
        </p>
      </div>
    </section>
  )
}
