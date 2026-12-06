import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

export default function AdminGuard() {
  const [status, setStatus] = useState<'loading' | 'allowed' | 'denied'>('loading')

  useEffect(() => {
    let active = true

    const checkAdmin = async () => {
      const { data: { session } } = await supabase.auth.getSession()

      if (!session) {
        if (active) setStatus('denied')
        return
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single()

      if (active) {
        setStatus(!error && data?.role === 'admin' ? 'allowed' : 'denied')
      }
    }

    checkAdmin()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      checkAdmin()
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  if (status === 'loading') {
    return <div className="admin-loading">Checking access...</div>
  }

  if (status === 'denied') {
    return <Navigate to="/admin/login" replace />
  }

  return <Outlet />
}
