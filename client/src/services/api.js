const SERVER_BASE = import.meta.env.VITE_SERVER_URL || (import.meta.env.PROD ? window.location.origin : 'http://localhost:5000');
const API_BASE_URL = `${SERVER_BASE}/api`;

export const checkServerHealth = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/health`);
    if (!res.ok) return false;
    const data = await res.json();
    return data.status === 'OK';
  } catch (err) {
    console.warn('[API] Backend unreachable, falling back to client simulation:', err.message);
    return false;
  }
};

export const createServerRoom = async (params) => {
  const res = await fetch(`${API_BASE_URL}/rooms/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to create room on server');
  }
  return res.json();
};

export const joinServerRoom = async (params) => {
  const res = await fetch(`${API_BASE_URL}/rooms/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to join room');
  }
  return res.json();
};

export const fetchServerRoomState = async (roomId) => {
  const res = await fetch(`${API_BASE_URL}/rooms/${roomId}/state`);
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to fetch room state');
  }
  return res.json();
};

export const advanceServerRound = async (roomId) => {
  const res = await fetch(`${API_BASE_URL}/rooms/${roomId}/next-round`, {
    method: 'POST'
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to advance round');
  }
  return res.json();
};

export const postServerMessage = async (roomId, msgData) => {
  const res = await fetch(`${API_BASE_URL}/rooms/${roomId}/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(msgData)
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to dispatch message');
  }
  return res.json();
};

export const executeServerPick = async (roomId, pickData) => {
  const res = await fetch(`${API_BASE_URL}/rooms/${roomId}/pick`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(pickData)
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to execute pick');
  }
  return res.json();
};
