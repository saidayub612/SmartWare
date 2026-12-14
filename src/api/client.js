// API client for UKH Findr (Smartware Lost & Found System)
// Communicates with Node.js + SQLite backend

const API_BASE = '/api';

export async function fetchItems(params = {}) {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${API_BASE}/items${query ? `?${query}` : ''}`);
  if (!res.ok) throw new Error('Failed to fetch items from SQLite');
  return res.json();
}

export async function fetchItemById(id, currentUserId) {
  const res = await fetch(`${API_BASE}/items/${id}${currentUserId ? `?currentUserId=${currentUserId}` : ''}`);
  if (!res.ok) throw new Error('Failed to fetch item');
  return res.json();
}

export async function createReport(reportData) {
  const res = await fetch(`${API_BASE}/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(reportData)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to create report in SQLite');
  }
  return res.json();
}

export async function toggleItemLike(itemId, userId) {
  const res = await fetch(`${API_BASE}/items/${itemId}/like`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId })
  });
  if (!res.ok) throw new Error('Failed to like item');
  return res.json();
}

export async function toggleItemSave(itemId, userId) {
  const res = await fetch(`${API_BASE}/items/${itemId}/save`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId })
  });
  if (!res.ok) throw new Error('Failed to save item');
  return res.json();
}

export async function addCommentToItem(itemId, userId, text) {
  const res = await fetch(`${API_BASE}/items/${itemId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, text })
  });
  if (!res.ok) throw new Error('Failed to post comment');
  return res.json();
}

export async function submitOwnershipClaim(itemId, claimData) {
  const res = await fetch(`${API_BASE}/items/${itemId}/claims`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(claimData)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to submit claim');
  }
  return res.json();
}

export async function updateClaimStatus(claimId, status, currentUserId, adminNote) {
  const res = await fetch(`${API_BASE}/claims/${claimId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, adminNote, currentUserId })
  });
  if (!res.ok) throw new Error('Failed to update claim status');
  return res.json();
}

export async function fetchUsers() {
  const res = await fetch(`${API_BASE}/users`);
  if (!res.ok) throw new Error('Failed to fetch users');
  return res.json();
}

export async function registerUser(userData) {
  const res = await fetch(`${API_BASE}/users/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to register account in SQLite');
  }
  return res.json();
}

export async function loginUser(credentials) {
  const res = await fetch(`${API_BASE}/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to authenticate user');
  }
  return res.json();
}

export async function fetchMobileInfo() {
  try {
    const res = await fetch(`${API_BASE}/mobile-info`);
    if (!res.ok) throw new Error('Failed to get mobile info');
    return res.json();
  } catch {
    return {
      ip: window.location.hostname || '192.168.0.108',
      port: 5173,
      mobileUrl: `http://${window.location.hostname || '192.168.0.108'}:5173/`
    };
  }
}

export async function fetchChats(userId) {
  const res = await fetch(`${API_BASE}/chats?userId=${userId}`);
  if (!res.ok) throw new Error('Failed to fetch chats');
  return res.json();
}

export async function sendChatMessage(chatId, senderId, text) {
  const res = await fetch(`${API_BASE}/chats/${chatId}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ senderId, text })
  });
  if (!res.ok) throw new Error('Failed to send message');
  return res.json();
}

export async function fetchNotifications(userId) {
  const res = await fetch(`${API_BASE}/notifications?userId=${userId}`);
  if (!res.ok) throw new Error('Failed to fetch notifications');
  return res.json();
}

export async function markNotificationsAsRead(userId) {
  const res = await fetch(`${API_BASE}/notifications/mark-read`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId })
  });
  return res.json();
}

export async function submitSupportTicket(ticketData) {
  const res = await fetch(`${API_BASE}/support`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ticketData)
  });
  if (!res.ok) throw new Error('Failed to submit support ticket');
  return res.json();
}

export async function fetchStats() {
  const res = await fetch(`${API_BASE}/stats`);
  if (!res.ok) throw new Error('Failed to fetch statistics');
  return res.json();
}
