// Storage utilities for API (Backend Migration)

const API_BASE = 'http://localhost:3000';

export const getStats = async () => {
  const response = await fetch(`${API_BASE}/api/stats`);
  if (!response.ok) throw new Error('Failed to fetch stats');
  return response.json(); // Returns { urls: [], clicks: [] }
};

export const addLink = async (originalUrl, customAlias = null, password = null, expiresAt = null) => {
  const response = await fetch(`${API_BASE}/api/shorten`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ originalUrl, customAlias, password, expiresAt })
  });
  
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to shorten URL');
  }
  
  return data;
};

export const deleteLink = async (linkId) => {
  const response = await fetch(`${API_BASE}/api/links/${linkId}`, {
    method: 'DELETE'
  });
  if (!response.ok) throw new Error('Failed to delete link');
};

export const clearAllLinks = async () => {
  const response = await fetch(`${API_BASE}/api/links`, {
    method: 'DELETE'
  });
  if (!response.ok) throw new Error('Failed to clear links');
};

export const clearAllClicks = async () => {
  const response = await fetch(`${API_BASE}/api/clicks`, {
    method: 'DELETE'
  });
  if (!response.ok) throw new Error('Failed to clear clicks');
};

export const unlockLink = async (code, password) => {
  const response = await fetch(`${API_BASE}/api/unlock/${code}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Failed to unlock');
  return data;
};

// We keep this for the "Test Link" button fallback if needed,
// but typically the backend handles redirecting directly.
export const getLinkById = async (id) => {
  const stats = await getStats();
  return stats.urls.find(l => l.id === id);
};
