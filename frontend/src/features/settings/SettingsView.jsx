import Field from '../../components/Field'

export function SettingsView({ user, onChangeEmail, onChangeName, onChangePassword, onRequestDelete, busy }) {
  return (
    <section className="card settings-card">
      <div className="card__head">
        <h2>Profile &amp; KYC Security</h2>
        <span className="pill">CIN {user.cin}</span>
      </div>
      <p className="muted">CIN records are immutable. Re-authentication is required to update your email.</p>

      <form onSubmit={onChangeName}>
        <Field label="New full name" name="userName" minLength="6" maxLength="30" pattern="[A-Za-z ]+" />
        <button disabled={busy}>Change name</button>
      </form>

      <form onSubmit={onChangePassword}>
        <Field label="Current password" name="currentPassword" type="password" />
        <Field label="New password" name="newPassword" type="password" minLength="12" maxLength="64" />
        <Field label="Confirm new password" name="confirmPassword" type="password" />
        <small className="hint">12–64 characters with uppercase, lowercase, a number and a symbol, no spaces.</small>
        <button disabled={busy}>Change password</button>
      </form>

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
