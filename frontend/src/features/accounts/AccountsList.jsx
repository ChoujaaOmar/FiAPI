export function AccountsList({ accounts, currentId, money, onSelect }) {
  if (!accounts.length) {
    return (
      <div className="empty-state">
        <p>No active accounts yet.</p>
        <span>Open your first MAD, USD, or EUR account to generate a RIB.</span>
      </div>
    )
  }

  return (
    <ul className="accounts">
      {accounts.map((a) => (
        <li key={a.accId}>
          <button
            type="button"
            aria-pressed={a.accId === currentId}
            onClick={() => onSelect(a.accId)}
          >
            <span>
              <strong>{a.nickname}</strong>
              <small>RIB {a.rib}</small>
            </span>
            <b>{money(a.balance, a.currency)}</b>
          </button>
          <button type="button" className="link" onClick={() => navigator.clipboard?.writeText(a.rib)}>
            Copy RIB
          </button>
        </li>
      ))}
    </ul>
  )
}
