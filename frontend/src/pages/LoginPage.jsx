import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { GoogleLogin } from '@react-oauth/google'

export default function LoginPage() {
  const [formData, setFormData] = useState({
    identifier: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login, loginAsAdmin, user, role } = useAuth()
  const { success, error: toastError } = useToast()

  useEffect(() => {
    if (user) {
      navigate(role === 'admin' ? '/admin' : '/dashboard')
    }
  }, [user, role, navigate])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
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

    if (!formData.identifier || !formData.password) {
      toastError('Email/Phone and password are required')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: formData.identifier,
          password: formData.password
        })
      })

      const data = await response.json()

      if (data.success) {
        success('Login successful')
        // Login user with proper data
        login(data.data, data.token)
      } else {
        toastError(data.error || 'Login failed')
      }
    } catch (err) {
      toastError('Error during login: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="pb-24 pt-8">
      <div className="max-w-md mx-auto px-4">
        <h2 className="text-cuckoo-red font-bold tracking-widest uppercase mb-2">Welcome Back</h2>
        <h3 className="text-3xl font-serif font-bold text-white mb-8">Sign In to Your Account</h3>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-300 mb-2">Email or Phone Number *</label>
            <input
              type="text"
              name="identifier"
              value={formData.identifier}
              onChange={handleChange}
              placeholder="Enter email or phone"
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-cuckoo-red text-white"
              disabled={loading}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-300 mb-2">Password *</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-cuckoo-red text-white"
              disabled={loading}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-cuckoo-red hover:bg-red-700 text-white font-bold rounded-lg uppercase tracking-widest transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing In...' : 'Sign In'}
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

        {/* Sign Up Link */}

        {/* Sign Up Link */}
        <p className="mt-6 text-center text-gray-400">
          Don't have an account?{' '}
          <Link
            to="/register"
            className="text-cuckoo-red hover:underline font-bold"
          >
            Sign Up
          </Link>
        </p>

        {/* Info Box */}
        <div className="mt-8 p-4 bg-gray-900 border border-gray-700 rounded-lg text-sm text-gray-400">
          <p className="mb-2">
            <strong className="text-gray-300">Access your account to:</strong>
          </p>
          <ul className="ml-4 space-y-1 list-disc">
            <li>View and manage your trips</li>
            <li>Join trips with trip codes</li>
            <li>Update food preferences</li>
            <li>Track payment status</li>
          </ul>
        </div>
      </div>
    </section>
  )
}
