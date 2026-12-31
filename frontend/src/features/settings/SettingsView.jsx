import Field from '../../components/Field'

export function SettingsView({ user, onChangeEmail, onRequestDelete, busy }) {
  return (
    <section className="card settings-card">
      <div className="card__head">
        <h2>Profile &amp; KYC Security</h2>
        <span className="pill">CIN {user.cin}</span>
      </div>
      <p className="muted">CIN records are immutable. Re-authentication is required to update your email.</p>

      <form onSubmit={onChangeEmail}>
        <Field label="New email" name="email" type="email" />
        <Field label="Current password" name="password" type="password" />
        <button disabled={busy}>{busy ? 'Updating…' : 'Change email'}</button>
      </form>

      <div className="danger-zone">
        <h3>Danger zone</h3>
        <p className="muted">Permanently removes your FiAPI profile and linked sessions.</p>
        <button type="button" className="btn-danger" onClick={onRequestDelete} disabled={busy}>
          Delete my profile
        </button>
      </div>
    </section>
  )
}
