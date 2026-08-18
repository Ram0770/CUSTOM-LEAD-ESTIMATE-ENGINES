const API_BASE = import.meta.env.VITE_API_BASE_URL || 'https://custom-lead-estimate-engines.onrender.com/api';

/**
 * Helper to perform fetch with JSON handling & error parsing
 */
async function apiRequest(endpoint, method = 'GET', data = null, customToken = null) {
  const token = customToken || localStorage.getItem('owner_token');
  
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    method,
    headers,
  };

  if (data) {
    config.body = JSON.stringify(data);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, config);
  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(result.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.errors = result.errors || [];
    throw error;
  }

  return result;
}

export const api = {
  // Public
  getPublicConfig: () => apiRequest('/config'),
  submitEstimate: (payload) => apiRequest('/estimate', 'POST', payload),

  // Auth
  loginAdmin: (credentials) => apiRequest('/auth/login', 'POST', credentials),
  logoutAdmin: () => apiRequest('/auth/logout', 'POST'),

  // Owner Admin
  getAdminConfig: (token) => apiRequest('/admin/config', 'GET', null, token),
  updateAdminConfig: (payload, token) => apiRequest('/admin/config', 'PUT', payload, token),
  getAdminLeads: (token) => apiRequest('/admin/leads', 'GET', null, token),
};
