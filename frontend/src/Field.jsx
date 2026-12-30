export default function Field({ label, ...props }) {
  return (
    <label>
      {label}
      <input name={props.name} required {...props} />
    </label>
  )
}

export const formData = (e) => {
  e.preventDefault()
  return Object.fromEntries(new FormData(e.currentTarget))
}
