import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://orderflow-production-5fcadc42.up.railway.app/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

api.interceptors.response.use(
  res => res,
  err => {
    const msg = err.response?.data?.message
      || err.response?.data?.error
      || err.message
      || 'Network error – is the backend running?'
    return Promise.reject(new Error(msg))
  }
)

export default api
