const NAV_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'accounts', label: 'Accounts' },
  { id: 'activity', label: 'Session Log' },
  { id: 'security', label: 'Profile & CIN' },
]

export function TopNav({ user, tab, onTab, onLogout }) {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand__mark" aria-hidden="true">◈</span>
        <div>
          <h1>FiAPI Bank</h1>
          <p>{user.userName} · {user.email}</p>
        </div>
      </div>

      <nav className="topnav" aria-label="Primary">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={tab === item.id ? 'page' : undefined}
            className={tab === item.id ? 'is-active' : 'btn-ghost'}
            onClick={() => onTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <button type="button" className="btn-ghost" onClick={onLogout}>Log out</button>
    </header>
  )
}
