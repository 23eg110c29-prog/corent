const BASE_URL = 'http://localhost:8080'

function getHeaders(token) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`
  return headers
}

function getAuthHeaders(token) {
  const headers = {}
  if (token) headers['Authorization'] = `Bearer ${token}`
  return headers
}

async function handleResponse(res) {
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || `Error ${res.status}`)
  return data
}

// ===== AUTH =====
export async function loginUser(phone, password) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST', headers: getHeaders(), body: JSON.stringify({ phone, password })
  })
  return handleResponse(res)
}

export async function registerUser(name, phone, password) {
  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST', headers: getHeaders(), body: JSON.stringify({ name, phone, password })
  })
  return handleResponse(res)
}

export async function sendOtp(phone) {
  const res = await fetch(`${BASE_URL}/auth/send-otp`, {
    method: 'POST', headers: getHeaders(), body: JSON.stringify({ phone })
  })
  return handleResponse(res)
}

export async function verifyOtp(phone, code) {
  const res = await fetch(`${BASE_URL}/auth/verify-otp`, {
    method: 'POST', headers: getHeaders(), body: JSON.stringify({ phone, code })
  })
  return handleResponse(res)
}

export async function resetPassword(phone, code, newPassword) {
  const res = await fetch(`${BASE_URL}/auth/reset-password`, {
    method: 'POST', headers: getHeaders(), body: JSON.stringify({ phone, code, newPassword })
  })
  return handleResponse(res)
}

// ===== USERS =====
export async function getUser(token, id) {
  const res = await fetch(`${BASE_URL}/users/${id}`, { headers: getHeaders(token) })
  return handleResponse(res)
}

export async function updateUser(token, id, data) {
  const res = await fetch(`${BASE_URL}/users/${id}`, {
    method: 'PUT', headers: getHeaders(token), body: JSON.stringify(data)
  })
  return handleResponse(res)
}

// ===== MATCHES =====
export async function getMatches(token, userId) {
  const res = await fetch(`${BASE_URL}/users/match/${userId}`, { headers: getHeaders(token) })
  return handleResponse(res)
}

// ===== VACANCIES =====
export async function searchVacancies(token, params) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => { if (v) query.set(k, v) })
  const res = await fetch(`${BASE_URL}/vacancies/search?${query}`, { headers: getHeaders(token) })
  return handleResponse(res)
}

export async function createVacancy(token, data) {
  const res = await fetch(`${BASE_URL}/vacancies`, {
    method: 'POST', headers: getHeaders(token), body: JSON.stringify(data)
  })
  return handleResponse(res)
}

export async function deleteVacancy(token, id) {
  const res = await fetch(`${BASE_URL}/vacancies/${id}`, { method: 'DELETE', headers: getHeaders(token) })
  return handleResponse(res)
}

// ===== PROPERTIES =====
export async function searchProperties(token, params) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => { if (v) query.set(k, v) })
  const res = await fetch(`${BASE_URL}/properties/search?${query}`, { headers: getHeaders(token) })
  return handleResponse(res)
}

export async function createProperty(token, data) {
  const res = await fetch(`${BASE_URL}/properties`, {
    method: 'POST', headers: getHeaders(token), body: JSON.stringify(data)
  })
  return handleResponse(res)
}

export async function deleteProperty(token, id) {
  const res = await fetch(`${BASE_URL}/properties/${id}`, { method: 'DELETE', headers: getHeaders(token) })
  return handleResponse(res)
}

// ===== IMAGES =====
export async function uploadImages(token, listingType, listingId, files) {
  const formData = new FormData()
  formData.append('listingType', listingType)
  formData.append('listingId', listingId)
  for (const file of files) formData.append('files', file)
  const res = await fetch(`${BASE_URL}/images/upload`, {
    method: 'POST', headers: getAuthHeaders(token), body: formData
  })
  return handleResponse(res)
}

export async function getImages(token, listingType, listingId) {
  const res = await fetch(`${BASE_URL}/images?listingType=${listingType}&listingId=${listingId}`, {
    headers: getHeaders(token)
  })
  return handleResponse(res)
}

// ===== FAVORITES =====
export async function toggleFavorite(token, listingType, listingId) {
  const res = await fetch(`${BASE_URL}/favorites/toggle`, {
    method: 'POST', headers: getHeaders(token),
    body: JSON.stringify({ listingType, listingId })
  })
  return handleResponse(res)
}

export async function getMyFavorites(token) {
  const res = await fetch(`${BASE_URL}/favorites`, { headers: getHeaders(token) })
  return handleResponse(res)
}

// ===== REVIEWS =====
export async function postReview(token, data) {
  const res = await fetch(`${BASE_URL}/reviews`, {
    method: 'POST', headers: getHeaders(token), body: JSON.stringify(data)
  })
  return handleResponse(res)
}

export async function getListingReviews(token, listingType, listingId) {
  const res = await fetch(`${BASE_URL}/reviews/listing?listingType=${listingType}&listingId=${listingId}`, {
    headers: getHeaders(token)
  })
  return handleResponse(res)
}

// ===== INTERESTS (Booking) =====
export async function sendInterest(token, listingType, listingId, message) {
  const res = await fetch(`${BASE_URL}/interests`, {
    method: 'POST', headers: getHeaders(token),
    body: JSON.stringify({ listingType, listingId, message })
  })
  return handleResponse(res)
}

/** Roommate match → chat request (receiver must accept before messaging) */
export async function sendMatchChatRequest(token, receiverId, message = '') {
  const res = await fetch(`${BASE_URL}/interests`, {
    method: 'POST', headers: getHeaders(token),
    body: JSON.stringify({ listingType: 'match', receiverId, message })
  })
  return handleResponse(res)
}

export async function getSentInterests(token) {
  const res = await fetch(`${BASE_URL}/interests/sent`, { headers: getHeaders(token) })
  return handleResponse(res)
}

export async function getReceivedInterests(token) {
  const res = await fetch(`${BASE_URL}/interests/received`, { headers: getHeaders(token) })
  return handleResponse(res)
}

export async function acceptInterest(token, id) {
  const res = await fetch(`${BASE_URL}/interests/${id}/accept`, {
    method: 'PUT', headers: getHeaders(token)
  })
  return handleResponse(res)
}

export async function rejectInterest(token, id) {
  const res = await fetch(`${BASE_URL}/interests/${id}/reject`, {
    method: 'PUT', headers: getHeaders(token)
  })
  return handleResponse(res)
}

// ===== ADMIN =====
export async function getAdminStats(token) {
  const res = await fetch(`${BASE_URL}/admin/stats`, { headers: getHeaders(token) })
  return handleResponse(res)
}

export async function getAdminUsers(token) {
  const res = await fetch(`${BASE_URL}/admin/users`, { headers: getHeaders(token) })
  return handleResponse(res)
}

export async function deleteAdminUser(token, id) {
  const res = await fetch(`${BASE_URL}/admin/users/${id}`, { method: 'DELETE', headers: getHeaders(token) })
  return handleResponse(res)
}

export async function setAdminRole(token, id, role) {
  const res = await fetch(`${BASE_URL}/admin/users/${id}/role`, {
    method: 'PUT', headers: getHeaders(token), body: JSON.stringify({ role })
  })
  return handleResponse(res)
}

export async function getAdminVacancies(token) {
  const res = await fetch(`${BASE_URL}/admin/vacancies`, { headers: getHeaders(token) })
  return handleResponse(res)
}

export async function verifyAdminVacancy(token, id) {
  const res = await fetch(`${BASE_URL}/admin/vacancies/${id}/verify`, {
    method: 'PUT', headers: getHeaders(token)
  })
  return handleResponse(res)
}

export async function deleteAdminVacancy(token, id) {
  const res = await fetch(`${BASE_URL}/admin/vacancies/${id}`, { method: 'DELETE', headers: getHeaders(token) })
  return handleResponse(res)
}

export async function getAdminProperties(token) {
  const res = await fetch(`${BASE_URL}/admin/properties`, { headers: getHeaders(token) })
  return handleResponse(res)
}

export async function verifyAdminProperty(token, id) {
  const res = await fetch(`${BASE_URL}/admin/properties/${id}/verify`, {
    method: 'PUT', headers: getHeaders(token)
  })
  return handleResponse(res)
}

export async function deleteAdminProperty(token, id) {
  const res = await fetch(`${BASE_URL}/admin/properties/${id}`, { method: 'DELETE', headers: getHeaders(token) })
  return handleResponse(res)
}

// ===== CHAT =====
export async function getChatHistory(token, otherUserId) {
  const res = await fetch(`${BASE_URL}/messages/${otherUserId}`, { headers: getHeaders(token) })
  return handleResponse(res)
}

export async function getChatContacts(token) {
  const res = await fetch(`${BASE_URL}/messages/contacts`, { headers: getHeaders(token) })
  return handleResponse(res)
}

// ===== NOTIFICATIONS =====
export async function getNotifications(token) {
  const res = await fetch(`${BASE_URL}/notifications`, { headers: getHeaders(token) })
  return handleResponse(res)
}

export async function getUnreadNotificationCount(token) {
  const res = await fetch(`${BASE_URL}/notifications/unread-count`, { headers: getHeaders(token) })
  return handleResponse(res)
}

export async function markNotificationAsRead(token, id) {
  const res = await fetch(`${BASE_URL}/notifications/${id}/read`, { method: 'PUT', headers: getHeaders(token) })
  return handleResponse(res)
}

export async function markAllNotificationsAsRead(token) {
  const res = await fetch(`${BASE_URL}/notifications/read-all`, { method: 'PUT', headers: getHeaders(token) })
  return handleResponse(res)
}

// ===== PAYMENTS =====
export async function initiateCheckout(token, paymentData) {
  const res = await fetch(`${BASE_URL}/payments/checkout`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify(paymentData)
  })
  return handleResponse(res)
}

export async function confirmPayment(token, id, status, provider) {
  const res = await fetch(`${BASE_URL}/payments/${id}/confirm?status=${status}&provider=${provider}`, {
    method: 'PUT',
    headers: getHeaders(token)
  })
  return handleResponse(res)
}

export async function getPaymentHistory(token) {
  const res = await fetch(`${BASE_URL}/payments/history`, { headers: getHeaders(token) })
  return handleResponse(res)
}
