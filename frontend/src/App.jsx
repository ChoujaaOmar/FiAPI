import { useEffect, useState } from 'react'
import api, { getToken, setToken } from './api/api'
import { ToastProvider, useToast } from './context/ToastContext'
import AuthView from './features/auth/AuthView'
import Dashboard from './pages/Dashboard'

let session

function restore() {
  if (getToken()) return Promise.resolve(true)
  return api.post('/auth/refresh').then(
    ({ data }) => { setToken(data.data.accessToken); return true },
    () => false,
  )
}

function Shell() {
  const [loggedIn, setLoggedIn] = useState(null)
  const toast = useToast()

  useEffect(() => {
    session ??= restore()
    session.then(setLoggedIn)
  }, [])

  async function logout() {
    try {
      await api.post('/auth/logout')
      setToken(null)
      setLoggedIn(false)
      toast.push({ title: 'Signed out', message: 'Your session was closed cleanly.', tone: 'info' })
    } catch {
      toast.push({ title: 'Logout failed', message: 'Could not revoke session, try again.', tone: 'error' })
    }
  }

  if (loggedIn === null) return <main className="shell shell--center">Loading…</main>
  if (!loggedIn) return <AuthView onLogin={() => setLoggedIn(true)} />
  return <Dashboard onLogout={logout} />
}

export default function App() {
  return (
    <ToastProvider>
      <Shell />
    </ToastProvider>
  )
}
