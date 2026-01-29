import { useEffect, useState } from 'react'
import { Routes, Route, Navigate, Link } from 'react-router-dom'
import './App.css'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import Dashboard from './pages/Dashboard.jsx'
import CardView from './pages/CardView.jsx'
import CardsList from './pages/CardsList.jsx'
import Home from './pages/Home.jsx'
import MyAccount from './pages/MyAccount.jsx'
import { supabase } from './components/supabaseClient'

function ProtectedRoute({ children }) {
  const [loading, setLoading] = useState(true)
  const [session, setSession] = useState(null)

  useEffect(() => {
    let isMounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) return
      setSession(data.session)
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!isMounted) return
      setSession(newSession)
    })

    return () => {
      isMounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  if (loading) {
    return null
  }

  if (!session) {
    return <Navigate to="/login" replace />
  }

  return children
}

function App() {
  const [session, setSession] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)

  useEffect(() => {
    let isMounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) return
      setSession(data.session)
      setCheckingSession(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!isMounted) return
      setSession(newSession)
    })

    return () => {
      isMounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setSession(null)
  }

  if (checkingSession) {
    return null
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <Link to="/" className="app-logo">
          Digital Visiting Card
        </Link>

        {/* Mobile Hamburger */}
        <button
          className="mobile-nav-toggle"
          onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
        >
          ☰
        </button>

        <nav className={`app-nav ${isMobileNavOpen ? 'mobile-open' : ''}`}>
          <Link to="/" onClick={() => setIsMobileNavOpen(false)}>Home</Link>
          <Link to="/cards" onClick={() => setIsMobileNavOpen(false)}>Explore</Link>
          {!session && (
            <>
              <Link to="/login" onClick={() => setIsMobileNavOpen(false)}>Login</Link>
              <Link to="/register" onClick={() => setIsMobileNavOpen(false)}>Register</Link>
            </>
          )}
          {session && (
            <>
              <Link to="/dashboard" onClick={() => setIsMobileNavOpen(false)}>My Card</Link>
              <Link to="/account" onClick={() => setIsMobileNavOpen(false)}>My Account</Link>
              <button
                type="button"
                className="app-nav-logout"
                onClick={() => {
                  handleLogout();
                  setIsMobileNavOpen(false);
                }}
              >
                Logout
              </button>
            </>
          )}
        </nav>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cards" element={<CardsList />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <MyAccount />
              </ProtectedRoute>
            }
          />
          <Route path="/card/:slug" element={<CardView />} />
          <Route path="/cards" element={<CardsList />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
