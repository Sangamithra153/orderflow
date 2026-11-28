import api from './api'

export const operationsService = {
  getSummary: () =>
    api.get('/operations/summary').then(r => r.data),
}
