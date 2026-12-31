import Field from '../../components/Field'

export function OpenAccountCard({ onSubmit, busy }) {
  return (
    <section className="card">
      <div className="card__head">
        <h2>Open an account</h2>
        <span className="pill pill--accent">Instant RIB</span>
      </div>
      <form onSubmit={onSubmit}>
        <Field
          label="Nickname (letters only)"
          name="nickname"
          minLength="3"
          maxLength="20"
          pattern="[A-Za-z ]+"
        />
        <Field label="Opening balance" name="balance" type="number" min="0" step="0.01" defaultValue="0" />
        <label>
          Currency
          <select name="currency" defaultValue="MAD">
            <option value="MAD">MAD</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
          </select>
        </label>
        <button disabled={busy}>{busy ? 'Opening…' : 'Open account'}</button>
      </form>
    </section>
  )
}
