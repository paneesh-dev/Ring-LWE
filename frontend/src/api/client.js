const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;
  if (!res.ok) {
    const message = data?.detail || data?.message || `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data;
}

export const api = {
  health: () => request('/health'),
  getDashboard: () => request('/dashboard'),

  uploadImage: (file, sessionId = null) => {
    const form = new FormData();
    form.append('file', file);
    if (sessionId) form.append('session_id', sessionId);
    return request('/upload', { method: 'POST', body: form });
  },

  uploadSample: () => request('/upload/sample', { method: 'POST' }),

  removeImage: (sessionId) =>
    request(`/sessions/${sessionId}/image`, { method: 'DELETE' }),

  kemKeygen: (sessionId) =>
    request('/kem/keygen', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId }),
    }),

  kemEncapsulate: (sessionId) =>
    request('/kem/encapsulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId }),
    }),

  kemDecapsulate: (sessionId) =>
    request('/kem/decapsulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId }),
    }),

  deriveKdf: (sessionId) =>
    request('/kdf/derive', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId }),
    }),

  encryptImage: (sessionId, autoPrepare = false) =>
    request('/encrypt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId, auto_prepare: autoPrepare }),
    }),

  decryptActive: (sessionId) =>
    request('/decrypt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId }),
    }),

  decryptUploadedPackage: (file, sessionId = null) => {
    const form = new FormData();
    form.append('file', file);
    if (sessionId) form.append('session_id', sessionId);
    return request('/decrypt/upload', { method: 'POST', body: form });
  },

  simulateMismatch: (sessionId, byteIndex = 0, bitIndex = 0) =>
    request('/mismatch-simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        session_id: sessionId,
        byte_index: byteIndex,
        bit_index: bitIndex,
      }),
    }),

  compareImages: (sessionId) => request(`/compare/${sessionId}`),

  getLogs: () => request('/logs'),
  clearLogs: () => request('/logs', { method: 'DELETE' }),
};
