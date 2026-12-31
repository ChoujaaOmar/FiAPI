export function formData(e) {
  e.preventDefault()
  return Object.fromEntries(new FormData(e.target).entries())
}
