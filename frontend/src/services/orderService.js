import api from './api'

export const orderService = {
  create:        (payload)        => api.post('/orders', payload).then(r => r.data),
  getAll:        (params)         => api.get('/orders', { params }).then(r => r.data),
  getById:       (id)             => api.get(`/orders/${id}`).then(r => r.data),
  getByReference:(ref)            => api.get(`/orders/reference/${ref}`).then(r => r.data),
  updateStatus:  (id, status)     => api.patch(`/orders/${id}/status`, { status }).then(r => r.data),
  cancel:        (id)             => api.post(`/orders/${id}/cancel`).then(r => r.data),
  getDashboard:  ()               => api.get('/dashboard/stats').then(r => r.data),
}
