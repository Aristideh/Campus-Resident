// Utility for admin‑protected API calls
export const adminFetch = async (url, options = {}) => {
  const token = localStorage.getItem('adminToken');
  const headers = {
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  return fetch(url, { ...options, headers });
};
