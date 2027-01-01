import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://home-vander-s.onrender.com/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true
})

// Request interceptor - attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('milkbook_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor - handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('milkbook_token')
      localStorage.removeItem('milkbook_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
  updateProfile: (data) => api.put('/auth/profile', data)
}

export const milkAPI = {
  getEntries: (params) => api.get('/milk', { params }),
  addEntry: (data) => api.post('/milk', data),
  deleteEntry: (id) => api.delete(`/milk/${id}`),
  getStats: () => api.get('/milk/stats')
}

export const paymentAPI = {
  getPayments: () => api.get('/payment'),
  addPayment: (data) => api.post('/payment', data),
  deletePayment: (id) => api.delete(`/payment/${id}`)
}

export default api
