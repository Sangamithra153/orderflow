import api from './api'

export const staffService = {
  getAll: (status) => api.get('/staff', { params: status ? { status } : {} }).then(r => r.data),
  getPendingCount: () => api.get('/staff/pending-count').then(r => r.data),
  approve: (id, managerName) => api.patch(`/staff/${id}/approve`, { managerName }).then(r => r.data),
  reject: (id, managerName) => api.patch(`/staff/${id}/reject`, { managerName }).then(r => r.data),
  register: (payload) => api.post('/auth/register', payload).then(r => r.data),
}
