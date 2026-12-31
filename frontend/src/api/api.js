import axios from 'axios'

const api = axios.create({ baseURL: '/api/v1' })
const KEY = 'fiapi_token'

export const getToken = () => sessionStorage.getItem(KEY)
export const setToken = (t) => (t ? sessionStorage.setItem(KEY, t) : sessionStorage.removeItem(KEY))

api.interceptors.request.use((config) => {
  if (getToken()) config.headers.Authorization = `Bearer ${getToken()}`
  return config
})

let refreshing = null
api.interceptors.response.use(undefined, async (error) => {
  const { config, response } = error
  const e = response?.data?.error
  // a wrong PIN is also 401, so match the token errors only
  const expired = e?.code === 'INVALIDE_TOKEN' || e?.message === 'jwt expired'
  if (!expired || config.retried) throw error
  config.retried = true
  try {
    refreshing ??= api.post('/auth/refresh').finally(() => (refreshing = null))
    setToken((await refreshing).data.data.accessToken)
  } catch {
    setToken(null)
    window.location.reload()
    throw error
  }
  return api(config)
})

export function errorText(err) {
  const e = err.response?.data?.error
  if (!e) return 'Could not reach the server. Is the backend running on port 3000?'
  if (typeof e === 'string') return e // rate limiter
  const details = (e.details || []).map((d) => d.message).filter(Boolean)
  return details.length ? details.join(' ') : e.message
}

export default api
