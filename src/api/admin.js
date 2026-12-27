import request from './request'

export function login(token) {
  return request.get('/admin/session', {
    headers: { 'X-Admin-Access-Token': token }
  })
}

export function fetchOptions() {
  return request.get('/admin/options')
}

export function fetchAlerts() {
  return request.get('/admin/alerts')
}

export function fetchConversions(params) {
  return request.get('/admin/conversions', { params })
}

export function fetchConversion(conversionRowId) {
  return request.get(`/admin/conversions/rows/${encodeURIComponent(conversionRowId)}`)
}

export function fetchPromotions() {
  return request.get('/admin/channel-promotion-links')
}

export function savePromotion(payload) {
  return request.post('/admin/channel-promotion-link', payload)
}

export function fetchApiClients() {
  return request.get('/admin/api-clients')
}

export function fetchApiClient(id) {
  return request.get(`/admin/api-clients/${id}`)
}

export function createApiClient(channel) {
  return request.post('/admin/api-clients', { channel })
}

export function updateApiClientStatus(id, status) {
  return request.post(`/admin/api-clients/${id}/status`, { status })
}
