import { useState } from 'react'
import api, { errorText, setToken } from '../../api/api'
import Field from '../../components/Field'
import { AnimatedVaultBackdrop } from '../../components/AnimatedVaultBackdrop'
import { useToast } from '../../context/ToastContext'
import { formData } from '../../utils/fromData'

export default function AuthView({ onLogin }) {
  const [isNew, setIsNew] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const toast = useToast()

  async function submit(e) {
    const body = formData(e)
    setBusy(true)
    setError('')
    try {
      if (isNew) {
        await api.post('/auth/register', body)
        toast.push({ title: 'Profile created', message: 'Signing you into FiAPI Vault…', tone: 'success' })
      }
      const { data } = await api.post('/auth/login', { email: body.email, password: body.password })
      setToken(data.data.accessToken)
      toast.push({ title: 'Welcome back', message: 'Session authenticated.', tone: 'success' })
      onLogin()
    } catch (err) {
      const msg = errorText(err)
      setError(msg)
      toast.push({ title: 'Authentication failed', message: msg, tone: 'error' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-stage">
      <AnimatedVaultBackdrop />
      <main className="auth">
        <aside className="auth__panel">
          <span className="pill">FiAPI Vault</span>
          <h2>Multi-currency accounts built for speed.</h2>
          <p>Instant RIB routing, PIN-guarded transfers, and real-time ledger visibility.</p>
          <ul className="auth__perks">
            <li>MAD · USD · EUR wallets</li>
            <li>4-retry PIN lock protection</li>
            <li>Stateless JWT + rotated refresh</li>
          </ul>
        </aside>

        <div className="auth__body">
          <h1>{isNew ? 'Create your profile' : 'Sign in to FiAPI'}</h1>
          <form onSubmit={submit}>
            {isNew && <Field label="Full name (6–30 letters)" name="userName" />}
            {isNew && <Field label="CIN (e.g. A1234567)" name="cin" pattern="[A-Z][0-9]{7}" />}
            <Field label="Email" name="email" type="email" />
            <Field label="Password" name="password" type="password" />
            {isNew && (
              <small className="hint">
                12–64 characters with uppercase, lowercase, a number and a symbol, no spaces.
              </small>
            )}
            {error && <p className="error" role="alert">{error}</p>}
            <button disabled={busy}>
              {busy ? 'Please wait…' : isNew ? 'Create profile' : 'Log in'}
            </button>
          </form>

          <button
            type="button"
            className="link"
            onClick={() => { setIsNew((v) => !v); setError('') }}
          >
            {isNew ? 'I already have a profile' : 'Create a new profile'}
          </button>
        </div>
      </main>
    </div>
  )
}
