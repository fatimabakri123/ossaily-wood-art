
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ArrowLeft, LockKeyhole } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import './AdminLogin.css'

export default function AdminLogin() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const checkExistingSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession()

        if (!session) {
          if (active) setCheckingSession(false)
          return
        }

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', session.user.id)
          .single()

        if (!active) return

        if (!profileError && profile?.role === 'admin') {
          navigate('/admin', { replace: true })
          return
        }

        setCheckingSession(false)
      } catch (err) {
        console.error('Session check failed:', err)
        if (active) setCheckingSession(false)
      }
    }

    checkExistingSession()

    return () => {
      active = false
    }
  }, [navigate])

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })

      if (loginError || !data.user) {
        setError('Invalid email or password.')
        return
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single()

      if (profileError || profile?.role !== 'admin') {
        console.error('Admin profile check failed:', {
          code: profileError?.code,
          message: profileError?.message,
          role: profile?.role,
          userId: data.user.id,
        })

        await supabase.auth.signOut()

        setError(
          profileError
            ? `Profile check failed: ${profileError.message}`
            : 'Owner access denied. This account is not an admin.'
        )
        return
      }

      navigate('/admin', { replace: true })
    } catch (err) {
      console.error('Login error:', err)
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (checkingSession) {
    return <div className="admin-loading">Checking owner session...</div>
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login-decoration admin-decoration-one" />
      <div className="admin-login-decoration admin-decoration-two" />

      <Link to="/" className="admin-back-link">
        <ArrowLeft size={16} />
        <span>Back to store</span>
      </Link>

      <section className="admin-login-wrapper">
        <div className="admin-brand-mark">
          <span className="admin-brand-name">OSSAILY</span>
          <span className="admin-brand-subtitle">WOOD ART</span>
          <span className="admin-brand-line" />
        </div>

        <div className="admin-login-card">
          <div className="admin-login-icon">
            <LockKeyhole size={21} strokeWidth={1.5} />
          </div>

          <span className="admin-eyebrow">PRIVATE ACCESS</span>

          <h1>Welcome Back</h1>

          <p className="admin-login-description">
            Sign in to access your store management dashboard.
          </p>

          <form onSubmit={handleLogin}>
            <div className="admin-form-group">
              <label htmlFor="admin-email">Email address</label>
              <input
                id="admin-email"
                type="email"
                placeholder="Enter your email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div className="admin-form-group">
              <label htmlFor="admin-password">Password</label>

              <div className="admin-password-wrapper">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />

                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="admin-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="admin-login-submit"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="admin-login-security">
            <LockKeyhole size={13} />
            <span>Secure owner access</span>
          </div>
        </div>

        <p className="admin-login-footer">
          © {new Date().getFullYear()} Ossaily Wood Art. All rights reserved.
        </p>
      </section>
    </main>
  )
}
