import axios from 'axios'

const api = axios.create({
  // In production (Vercel), set VITE_API_URL=https://your-app.onrender.com/api
  // In local dev, Vite proxies /api → localhost:8000
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token from localStorage on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('aegis_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Redirect to login on 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('aegis_token')
      localStorage.removeItem('aegis_user')
      window.location.href = '/auth'
    }
    return Promise.reject(error)
  },
)

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  updateMe: (data) => api.patch('/auth/me', data),
}

export const healthApi = {
  checkin: (data) => api.post('/health/checkin', data),
  history: (limit = 30) => api.get(`/health/history?limit=${limit}`),
  latest: () => api.get('/health/latest'),
  trends: (days = 14) => api.get(`/health/trends?days=${days}`),
}

export const agentApi = {
  analyze: () => api.post('/agents/analyze'),
  getPlan: () => api.get('/agents/plan'),
  chat: (message) => api.post('/agents/chat', { message }),
  latestAnalysis: () => api.get('/agents/analysis/latest'),
}

export const configApi = {
  getProvider: () => api.get('/config/provider'),
}

export default api
