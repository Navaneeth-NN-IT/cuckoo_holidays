import React, {createContext, useContext, useState, useEffect} from 'react'

const AuthContext = createContext()

export function AuthProvider({children}){
  const [authState, setAuthState] = useState({
    user: null,
    role: 'guest',
    loading: true
  })

  // Check for persisted session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('user')
    const savedRole = localStorage.getItem('role')
    const savedToken = localStorage.getItem('token')
    
    if (savedUser && savedRole) {
      try {
        setAuthState({
          user: JSON.parse(savedUser),
          role: savedRole,
          loading: false
        })
        // If token exists, we assume it's valid for now. 
        // Ideally we'd validate it with an API call but that might delay rendering.
      } catch (e) {
        console.error('Failed to restore session:', e)
        localStorage.removeItem('user')
        localStorage.removeItem('role')
        localStorage.removeItem('token')
        setAuthState(prev => ({ ...prev, loading: false }))
      }
    } else {
      setAuthState(prev => ({ ...prev, loading: false }))
    }
  }, [])

  const login = (userData, token) => {
    const role = userData.role || 'user'
    setAuthState(prev => ({
      ...prev,
      user: userData,
      role: role
    }))
    localStorage.setItem('user', JSON.stringify(userData))
    localStorage.setItem('role', role)
    if (token) localStorage.setItem('token', token)
  }

  const loginAsAdmin = (token) => {
    const adminUser = { id: 1, name: 'Admin', phone: 'admin', role: 'admin' }
    setAuthState(prev => ({
      ...prev,
      user: adminUser,
      role: 'admin'
    }))
    localStorage.setItem('user', JSON.stringify(adminUser))
    localStorage.setItem('role', 'admin')
    if (token) localStorage.setItem('token', token)
  }

  // Legacy support for demo
  const loginAs = (newRole = 'user') => {
    if (newRole === 'admin') {
      loginAsAdmin()
    } else if (newRole === 'user') {
      const demoUser = { id: 1, name: 'Demo User', phone: '9999999999', role: 'user' }
      login(demoUser)
    } else {
      logout()
    }
  }

  const logout = () => {
    setAuthState(prev => ({
      ...prev,
      user: null,
      role: 'guest'
    }))
    localStorage.removeItem('user')
    localStorage.removeItem('role')
    localStorage.removeItem('token')
  }

  return (
    <AuthContext.Provider value={{
      role: authState.role, 
      user: authState.user, 
      loading: authState.loading, 
      login, 
      loginAs, 
      loginAsAdmin, 
      logout
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)

export default AuthContext
