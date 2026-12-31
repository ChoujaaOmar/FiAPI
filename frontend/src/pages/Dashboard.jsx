import { useCallback, useEffect, useRef, useState } from 'react'
import api, { errorText } from '../api/api'
import  { formData } from '../utils/fromData'

import Field  from '../components/Field'
const money = (n, currency) =>
  Number(n).toLocaleString('en-US', { minimumFractionDigits: 2 }) + ' ' + currency

export default function Dashboard({ onLogout }) {
  const [user, setUser] = useState(null)
  const [accounts, setAccounts] = useState([])
  const [selected, setSelected] = useState('')
  const [action, setAction] = useState('deposit')
  const [notice, setNotice] = useState(null)
  const [newPin, setNewPin] = useState(null)
  const [log, setLog] = useState([])
  const [busy, setBusy] = useState(false)
  // the backend caches GET /user and doesn't clear it on create/delete
  const created = useRef(new Set())

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/user')
      setUser(data.data)
      const ids = new Set([...data.data.accounts.map((a) => a.accId), ...created.current])
      const results = await Promise.allSettled([...ids].map((id) => api.get(`/accounts/${id}`)))
      setAccounts(results.filter((r) => r.status === 'fulfilled').map((r) => r.value.data.data))
    } catch (err) {
      setNotice({ bad: true, text: errorText(err) })
    }
  }, [])

useEffect(() => {
  Promise.resolve().then(load)
}, [load])
  const current = accounts.find((a) => a.accId === selected) || accounts[0]
  const totals = accounts.reduce((t, a) => ({ ...t, [a.currency]: (t[a.currency] || 0) + Number(a.balance) }), {})

  async function run(request, form, after) {
    setBusy(true)
    setNotice(null)
    try {
      const { data } = await request()
      after?.(data)
      form?.reset()
      setNotice({ text: data.message })
      await load()
    } catch (err) {
      setNotice({ bad: true, text: errorText(err) })
    } finally {
      setBusy(false)
    }
  }

  function move(e) {
    const body = formData(e)
    const idKey = action === 'transfer' ? 'senderAccountId' : 'accId'
    run(
      () => api.post(`/transactions/${action}`, { ...body, [idKey]: current.accId }),
      e.target,
      () => setLog((l) => [{ id: Date.now(), action, amount: body.amount, account: current }, ...l]),
    )
  }

  function openAccount(e) {
    const body = formData(e)
    run(() => api.post('/accounts', body), e.target, ({ data }) => {
      created.current.add(data.accId)
      setSelected(data.accId)
      setNewPin(data)
    })
  }

  function closeAccount() {
    if (!window.confirm(`Close "${current.nickname}"?`)) return
    run(() => api.delete(`/accounts/${current.accId}`), null, () => created.current.delete(current.accId))
  }

  function changeEmail(e) {
    const body = formData(e)
    run(() => api.patch('/user/email', body), e.target)
  }

  async function deleteProfile() {
    if (!window.confirm('Delete your profile permanently?')) return
    try {
      await api.delete('/user')
      onLogout()
    } catch (err) {
      setNotice({ bad: true, text: errorText(err) })
    }
  }

  if (!user) return <main>{notice ? <><p className="error">{notice.text}</p><button onClick={onLogout}>Log out</button></> : 'Loading…'}</main>

  return (
    <main>
      <header>
        <div>
          <h1>FiAPI Bank</h1>
          <p>{user.userName}, {user.email}</p>
        </div>
        <button className="link" onClick={onLogout}>Log out</button>
      </header>

      <p className="total">
        {Object.entries(totals).map(([c, v]) => <span key={c}>{money(v, c)}</span>)}
        {!accounts.length && <span>Open your first account below.</span>}
      </p>

      {newPin && (
        <p className="pin" role="alert">
          PIN for {newPin.nickname}: <strong>{newPin.pin}</strong>. Save it now, it is shown only once.
          <button className="link" onClick={() => setNewPin(null)}>I saved it</button>
        </p>
      )}
      {notice && <p className={notice.bad ? 'error' : 'ok'} role="status">{notice.text}</p>}

      <ul className="accounts">
        {accounts.map((a) => (
          <li key={a.accId}>
            <button aria-pressed={a === current} onClick={() => setSelected(a.accId)}>
              <span>{a.nickname}<small>RIB {a.rib}</small></span>
              <b>{money(a.balance, a.currency)}</b>
            </button>
          </li>
        ))}
      </ul>

      <div className="columns">
        {current && (
          <section>
            <h2>Move money from {current.nickname}</h2>
            <nav>
              {['deposit', 'withdraw', 'transfer'].map((x) => (
                <button key={x} aria-pressed={x === action} onClick={() => setAction(x)}>{x}</button>
              ))}
            </nav>
            <form onSubmit={move}>
              {action === 'transfer' && <Field label="Receiver RIB (24 digits)" name="receiverRib" pattern="[0-9]{24}" />}
              <Field label="Amount" name="amount" type="number" min="0.01" step="0.01" />
              <Field label="PIN" name="pin" type="password" inputMode="numeric" pattern="[0-9]{4}" maxLength="4" />
              <button disabled={busy}>Confirm {action}</button>
            </form>
            <button className="link danger" onClick={closeAccount} disabled={busy}>Close this account</button>
          </section>
        )}

        <section>
          <h2>Open an account</h2>
          <form onSubmit={openAccount}>
            <Field label="Nickname (letters only)" name="nickname" minLength="3" maxLength="20" pattern="[A-Za-z ]+" />
            <Field label="Opening balance" name="balance" type="number" min="0" step="0.01" defaultValue="0" />
            <label>Currency
              <select name="currency"><option>MAD</option><option>USD</option><option>EUR</option></select>
            </label>
            <button disabled={busy}>Open account</button>
          </form>
        </section>
      </div>

      {log.length > 0 && (
        <section>
          <h2>This session</h2>
          {log.map((l) => <p key={l.id}>{l.action}: {money(l.amount, l.account.currency)}, {l.account.nickname}</p>)}
        </section>
      )}

      <details>
        <summary>Profile settings (CIN {user.cin})</summary>
        <form onSubmit={changeEmail}>
          <Field label="New email" name="email" type="email" />
          <Field label="Current password" name="password" type="password" />
          <button disabled={busy}>Change email</button>
        </form>
        <button className="link danger" onClick={deleteProfile}>Delete my profile</button>
      </details>
    </main>
  )
}
