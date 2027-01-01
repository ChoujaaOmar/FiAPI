import Field from '../../components/Field'

const ACTIONS = ['deposit', 'withdraw', 'transfer']

export function MoveMoneyCard({ account, accounts, action, onActionChange, onSubmit, onRequestClose, busy }) {
  if (!account) return null

  return (
    <section className="card">
      <div className="card__head">
        <h2>Move money · {account.nickname}</h2>
        <span className="pill">{account.currency}</span>
      </div>

      <nav className="segmented" aria-label="Transaction type">
        {ACTIONS.map((x) => (
          <button
            key={x}
            type="button"
            aria-pressed={x === action}
            onClick={() => onActionChange(x)}
          >
            {x}
          </button>
        ))}
      </nav>

      <form onSubmit={onSubmit}>
        {action === 'transfer' && (
          <>
            <Field label="Receiver RIB (24 digits)" name="receiverRib" list="own-ribs" inputMode="numeric" pattern="( *[0-9]){24} *" />
            <datalist id="own-ribs">
              {accounts.filter((a) => a.accId !== account.accId).map((a) => (
                <option key={a.accId} value={a.rib}>{a.nickname}</option>
              ))}
            </datalist>
          </>
        )}
        <Field label="Amount" name="amount" type="number" min="100" step="100" />
        <Field
          label="PIN"
          name="pin"
          type="password"
          inputMode="numeric"
          pattern="[0-9]{4}"
          maxLength="4"
        />
        <button disabled={busy}>{busy ? 'Processing…' : `Confirm ${action}`}</button>
      </form>

      <button type="button" className="link danger" onClick={onRequestClose} disabled={busy}>
        Close this account
      </button>
    </section>
  )
}
