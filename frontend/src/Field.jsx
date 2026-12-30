export default function Field({ label, ...props }) {
  return (
    <label>
      {label}
      <input name={props.name} required {...props} />
    </label>
  )
}


