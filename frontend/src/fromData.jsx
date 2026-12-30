export const formData = (e) => {
  e.preventDefault()
  return Object.fromEntries(new FormData(e.currentTarget))
}
