import api from './api'

export const analyticsService = {
  getOverview: () =>
    api.get('/analytics/overview').then(r => r.data),
}
