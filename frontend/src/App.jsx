import api, { errorText, getToken, setToken } from './api/api'
import Field from './components/Field'
import {formData } from "./utils/fromData"
import Dashboard from './pages/Dashboard'
import { useEffect, useState } from 'react'

function Auth({ onLogin }) {
  const [isNew, setIsNew] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    const body = formData(e)
    setBusy(true)
    setError('')
    try {
      if (isNew) await api.post('/auth/register', body)
      const { data } = await api.post('/auth/login', { email: body.email, password: body.password })
      setToken(data.data.accessToken)
      onLogin()
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth">
      <h1>FiAPI Bank</h1>
      <form onSubmit={submit}>
        {isNew && <Field label="Full name (6–30 letters)" name="userName" />}
        {isNew && <Field label="CIN (like A1234567)" name="cin" pattern="[A-Z][0-9]{7}" />}
        <Field label="Email" name="email" type="email" />
        <Field label="Password" name="password" type="password" />
        {isNew && <small>8+ characters with upper, lower, number and one of @$!%*?&amp;</small>}
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{isNew ? 'Create profile' : 'Log in'}</button>
      </form>
      <button className="link" onClick={() => { setIsNew(!isNew); setError('') }}>
        {isNew ? 'I already have a profile' : 'Create a new profile'}
      </button>
    </main>
  )
}
let session // prevents a double refresh in React StrictMode

function restore() {
  if (getToken()) return Promise.resolve(true)
  return api.post('/auth/refresh').then(
    ({ data }) => { setToken(data.data.accessToken); return true },
    () => false,
  )
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(null)

  useEffect(() => {
    session ??= restore()
    session.then(setLoggedIn)
  }, [])

  async function logout() {
    try {
      await api.post('/auth/logout')
      setToken(null)
      setLoggedIn(false)
    } catch {
      alert('Logout failed, try again.')
    }
  }

  if (loggedIn === null) return <main>Loading…</main>
  if (!loggedIn) return <Auth onLogin={() => setLoggedIn(true)} />
  return <Dashboard onLogout={logout} />
}
