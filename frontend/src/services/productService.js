import api from './api'

export const productService = {
  getAll:             (search) => api.get('/products', { params: search ? { search } : {} }).then(r => r.data),
  getById:            (id)    => api.get(`/products/${id}`).then(r => r.data),
  getInventory:       ()      => api.get('/products/inventory').then(r => r.data),
  getRecommendations: (reorderTarget = 20, lowStockThreshold = 5) =>
    api.get('/products/inventory/recommendations', {
      params: { reorderTarget, lowStockThreshold }
    }).then(r => r.data),
}
