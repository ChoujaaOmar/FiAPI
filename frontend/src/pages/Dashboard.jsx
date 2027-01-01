import { useCallback, useEffect, useRef, useState } from 'react'
import api, { errorText } from '../api/api'
import { ConfirmModal } from '../components/ConfirmModal'
import { PinRevealModal } from '../components/PinRevealModal'
import { TopNav } from '../components/TopNav'
import { useToast } from '../context/ToastContext'
import { AccountsList } from '../features/accounts/AccountsList'
import { OpenAccountCard } from '../features/accounts/OpenAccountCard'
import { SettingsView } from '../features/settings/SettingsView'
import { MoveMoneyCard } from '../features/transactions/MoveMoneyCard'
import { formData } from '../utils/fromData'

const money = (n, currency) =>
  `${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2 })} ${currency}`

export default function Dashboard({ onLogout }) {
  const [user, setUser] = useState(null)
  const [accounts, setAccounts] = useState([])
  const [selected, setSelected] = useState('')
  const [tab, setTab] = useState('overview')
  const [action, setAction] = useState('deposit')
  const [newPin, setNewPin] = useState(null)
  const [confirmState, setConfirmState] = useState(null)
  const [log, setLog] = useState([])
  const [busy, setBusy] = useState(false)
  const created = useRef(new Set())
  const toast = useToast()

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/user')
      setUser(data.data)
      const ids = new Set([...data.data.accounts.map((a) => a.accId), ...created.current])
      const results = await Promise.allSettled([...ids].map((id) => api.get(`/accounts/${id}`)))
      setAccounts(results.filter((r) => r.status === 'fulfilled').map((r) => r.value.data.data))
    } catch (err) {
      toast.push({ title: 'Sync failed', message: errorText(err), tone: 'error' })
    }
  }, [toast])

  useEffect(() => {
    Promise.resolve().then(load)
  }, [load])

  const current = accounts.find((a) => a.accId === selected) || accounts[0]
  const totals = accounts.reduce(
    (t, a) => ({ ...t, [a.currency]: (t[a.currency] || 0) + Number(a.balance) }),
    {},
  )

  async function run(request, form, after) {
    setBusy(true)
    try {
      const { data } = await request()
      after?.(data)
      form?.reset()
      toast.push({ title: 'Success', message: data.message || 'Action completed.', tone: 'success' })
      await load()
    } catch (err) {
      toast.push({ title: 'Action failed', message: errorText(err), tone: 'error' })
    } finally {
      setBusy(false)
    }
  }

  function move(e) {
    if (!current) return
    const body = formData(e)
    if (body.receiverRib) body.receiverRib = body.receiverRib.replace(/\s/g, '')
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

  async function handleConfirm() {
    if (confirmState === 'close-account' && current) {
      await run(
        () => api.delete(`/accounts/${current.accId}`),
        null,
        () => created.current.delete(current.accId),
      )
      setConfirmState(null)
    } else if (confirmState === 'delete-profile') {
      setBusy(true)
      try {
        await api.delete('/user')
        toast.push({ title: 'Profile deleted', message: 'Your account has been removed.', tone: 'info' })
        onLogout()
      } catch (err) {
        toast.push({ title: 'Delete failed', message: errorText(err), tone: 'error' })
      } finally {
        setBusy(false)
        setConfirmState(null)
      }
    }
  }

  function changeEmail(e) {
    run(() => api.patch('/user/email', formData(e)), e.target)
  }

  function changeName(e) {
    run(() => api.patch('/user/username', formData(e)), e.target)
  }

  function changePassword(e) {
    run(() => api.patch('/user/password', formData(e)), e.target)
  }

  if (!user) {
    return (
      <main className="shell shell--center">
        <div className="skeleton-card">Loading FiAPI Vault…</div>
      </main>
    )
  }

  return (
    <main className="shell">
      <TopNav user={user} tab={tab} onTab={setTab} onLogout={onLogout} />

      <section className="hero-balance" aria-label="Total balances">
        <div>
          <span className="hero-balance__label">Portfolio Liquidity</span>
          <div className="total">
            {Object.entries(totals).map(([c, v]) => <span key={c}>{money(v, c)}</span>)}
            {!accounts.length && <span>Open your first account to get started.</span>}
          </div>
        </div>
        <div className="hero-balance__meta">{accounts.length} active account(s)</div>
      </section>

      {tab === 'overview' && (
        <>
          <AccountsList
            accounts={accounts}
            currentId={current?.accId}
            money={money}
            onSelect={setSelected}
          />
          <div className="columns">
            <MoveMoneyCard
              account={current}
              accounts={accounts}
              action={action}
              onActionChange={setAction}
              onSubmit={move}
              onRequestClose={() => setConfirmState('close-account')}
              busy={busy}
            />
            <OpenAccountCard onSubmit={openAccount} busy={busy} />
          </div>
        </>
      )}

      {tab === 'accounts' && (
        <div className="columns">
          <section className="card">
            <div className="card__head"><h2>All Accounts</h2></div>
            <AccountsList
              accounts={accounts}
              currentId={current?.accId}
              money={money}
              onSelect={(id) => { setSelected(id); setTab('overview') }}
            />
          </section>
          <OpenAccountCard onSubmit={openAccount} busy={busy} />
        </div>
      )}

      {tab === 'activity' && (
        <section className="card">
          <div className="card__head"><h2>Session Activity</h2></div>
          {log.length ? (
            <ul className="activity-list">
              {log.map((l) => (
                <li key={l.id}>
                  <strong>{l.action}</strong>
                  <span>{l.account.nickname}</span>
                  <b>{money(l.amount, l.account.currency)}</b>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No movements recorded in this session yet.</p>
          )}
        </section>
      )}

      {tab === 'security' && (
        <SettingsView
          user={user}
          onChangeEmail={changeEmail}
          onChangeName={changeName}
          onChangePassword={changePassword}
          onRequestDelete={() => setConfirmState('delete-profile')}
          busy={busy}
        />
      )}

      <PinRevealModal pinData={newPin} onClose={() => setNewPin(null)} />
      <ConfirmModal
        open={Boolean(confirmState)}
        danger
        busy={busy}
        title={confirmState === 'delete-profile' ? 'Delete profile permanently?' : `Close "${current?.nickname}"?`}
        description={
          confirmState === 'delete-profile'
            ? 'This revokes your access and removes your profile data.'
            : 'Closing an account cannot be undone once confirmed.'
        }
        confirmLabel={confirmState === 'delete-profile' ? 'Delete profile' : 'Close account'}
        onConfirm={handleConfirm}
        onCancel={() => !busy && setConfirmState(null)}
      />
    </main>
  )
}
