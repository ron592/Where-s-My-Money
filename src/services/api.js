/**
 * Thin HTTP client for the future FastAPI backend.
 * All backend calls go through here. In `mock` mode (default) the data service
 * never calls these — see dataService.js. Endpoints mirror the planned FastAPI
 * routes so wiring the backend is a one-line switch (VITE_DATA_SOURCE=api).
 */
const BASE = import.meta.env.VITE_API_BASE || '/api';

class ApiError extends Error {
  constructor(message, status, body) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

async function request(path, { method = 'GET', body, signal } = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (networkErr) {
    throw new ApiError('לא ניתן להתחבר לשרת', 0, { cause: String(networkErr) });
  }
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    throw new ApiError(data?.detail || `שגיאת שרת (${res.status})`, res.status, data);
  }
  return data;
}

/* ---- Planned FastAPI endpoints ------------------------------------------ */
export const api = {
  // GET /api/profile
  getProfile: (signal) => request('/profile', { signal }),
  // PUT /api/profile
  saveProfile: (profile) => request('/profile', { method: 'PUT', body: profile }),
  // GET /api/tax-years/{year}
  getYearData: (year, signal) => request(`/tax-years/${year}`, { signal }),
  // PUT /api/tax-years/{year}
  saveYearData: (year, data) => request(`/tax-years/${year}`, { method: 'PUT', body: data }),
  // GET /api/rule-packs/{year}
  getRulePack: (year, signal) => request(`/rule-packs/${year}`, { signal }),
  // POST /api/calculate  { yearData, profile, scenario, overrides }
  calculate: (payload) => request('/calculate', { method: 'POST', body: payload }),
  // POST /api/tax-years/{year}/income
  addIncome: (year, item) => request(`/tax-years/${year}/income`, { method: 'POST', body: item }),
};

export { ApiError };
