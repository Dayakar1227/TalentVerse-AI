// In dev, Vite proxies /api and /uploads to the backend (see vite.config.js).
// In production (Vercel), VITE_API_BASE_URL is set to the Render backend URL.
const DEFAULT_API_BASE_URL = 'https://talentverse-ai-1.onrender.com';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || (import.meta.env.PROD ? DEFAULT_API_BASE_URL : '');

const TOKEN_KEY = 'talentverse_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function normalizeUser(user) {
  if (!user) return null;
  return {
    ...user,
    avatar: user.avatar || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(user.name || user.email || 'TV')}`,
    trustScore: Math.round(user.trust_score ?? user.trustScore ?? 50),
    trustScoreLevel: user.trust_score_level ?? user.trustScoreLevel ?? 'Newcomer',
    portfolioCount: user.portfolio_count ?? user.portfolioCount ?? 0,
    isVerified: user.is_verified ?? user.isVerified ?? false,
    roles: user.roles ?? (user.role ? [user.role] : []),
    interestedRoles: user.interested_roles ?? user.interestedRoles ?? user.skills ?? [],
    gender: user.gender ?? '',
    dateOfBirth: user.date_of_birth ?? user.dateOfBirth ?? '',
  };
}

export function resolveAssetUrl(url) {
  if (!url || url.startsWith('http') || url.startsWith('blob:') || url.startsWith('data:')) return url;
  return `${API_BASE_URL}${url}`;
}

async function request(path, options = {}) {
  const headers = new Headers(options.headers);
  const token = getToken();
  if (!(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;
  if (!response.ok) throw new Error(data?.detail || 'Something went wrong. Please try again.');
  return data;
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export async function registerUser(payload) {
  const data = await request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) });
  setToken(data.access_token);
  return normalizeUser(data.user);
}

export async function loginUser(payload) {
  const data = await request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) });
  setToken(data.access_token);
  return normalizeUser(data.user);
}

export async function getCurrentUser() {
  return normalizeUser(await request('/api/auth/me'));
}

// ── Users ─────────────────────────────────────────────────────────────────────
export async function getDashboardStats() { return request('/api/users/dashboard'); }
export async function updateProfile(payload) { return normalizeUser(await request('/api/users/me', { method: 'PATCH', body: JSON.stringify(payload) })); }
export async function uploadAvatar(file) {
  const data = new FormData(); data.append('file', file);
  return normalizeUser(await request('/api/users/me/avatar', { method: 'POST', body: data }));
}
export async function getNotifications() { return request('/api/users/notifications'); }
export async function markNotificationsRead() { return request('/api/users/notifications/read', { method: 'POST', body: JSON.stringify({}) }); }
export async function getPublicUser(userId) { return normalizeUser(await request(`/api/users/${userId}`)); }
export async function searchUsers(q) { return request(`/api/users/search/users?q=${encodeURIComponent(q)}`); }
export async function deleteAccount() { return request('/api/users/me', { method: 'DELETE' }); }

// ── Portfolio ─────────────────────────────────────────────────────────────────
export async function getPortfolioItems() { return request('/api/portfolio/'); }
export async function getPublicPortfolioItems(userId) { return request(`/api/portfolio/public/${userId}`); }
export async function uploadPortfolioItem({ title, category, description, tags, file }) {
  const data = new FormData();
  data.append('title', title); data.append('category', category);
  data.append('description', description || ''); data.append('tags', tags || ''); data.append('file', file);
  return request('/api/portfolio/upload', { method: 'POST', body: data });
}

// ── Collaborations ────────────────────────────────────────────────────────────
export async function getCollaborations(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => { if (value && value !== 'All') searchParams.set(key, value); });
  const suffix = searchParams.toString() ? `?${searchParams.toString()}` : '';
  return request(`/api/collaborations/${suffix}`);
}
export async function createCollaboration(payload) {
  return request('/api/collaborations/', { method: 'POST', body: JSON.stringify(payload) });
}
export async function expressCollaborationInterest(collaborationId) {
  return request(`/api/collaborations/${collaborationId}/interest`, { method: 'POST', body: JSON.stringify({}) });
}

// ── Jobs ──────────────────────────────────────────────────────────────────────
export async function getJobs({ category, search, type, location, limit = 20 } = {}) {
  const p = new URLSearchParams({ limit });
  if (category && category !== 'All') p.set('category', category);
  if (search) p.set('search', search);
  if (type) p.set('type', type);
  if (location) p.set('location', location);
  return request(`/api/jobs/?${p.toString()}`);
}
export async function postJob(payload) {
  return request('/api/jobs/', { method: 'POST', body: JSON.stringify(payload) });
}
export async function applyToJob(jobId) {
  return request(`/api/jobs/${jobId}/apply`, { method: 'POST', body: JSON.stringify({}) });
}

// ── Companies ─────────────────────────────────────────────────────────────────
export async function getCompany(companyId) { return request(`/api/companies/${companyId}`); }
export async function listCompanies() { return request('/api/companies/'); }

// ── Feed ──────────────────────────────────────────────────────────────────────
export async function getFeed({ page = 1, limit = 12, category = '' } = {}) {
  const params = new URLSearchParams({ page, limit });
  if (category && category !== 'All') params.set('category', category);
  return request(`/api/feed/?${params.toString()}`);
}
export async function likeFeedItem(itemId) {
  return request(`/api/feed/${itemId}/like`, { method: 'POST', body: JSON.stringify({}) });
}
export async function recordView(itemId) {
  return request(`/api/feed/${itemId}/view`, { method: 'POST', body: JSON.stringify({}) });
}

// ── Messages ──────────────────────────────────────────────────────────────────
export async function getConversations() { return request('/api/messages/conversations'); }
export async function getMessages(otherUserId, limit = 50) {
  return request(`/api/messages/${otherUserId}?limit=${limit}`);
}
export async function sendMessage(toUserId, content) {
  return request('/api/messages/send', { method: 'POST', body: JSON.stringify({ to_user_id: toUserId, content }) });
}
export async function getUnreadCount() { return request('/api/messages/unread/count'); }

/**
 * Create a WebSocket connection for real-time chat.
 * Returns the WebSocket instance.
 */
export function createChatSocket(otherUserId) {
  const token = getToken();
  const base = API_BASE_URL || window.location.origin;
  const wsBase = base.replace(/^https?/, match => match === 'https' ? 'wss' : 'ws');
  return new WebSocket(`${wsBase}/api/messages/ws/${otherUserId}?token=${token}`);
}

// ── Groups ────────────────────────────────────────────────────────────────────
export async function getGroups() { return request('/api/groups/'); }
export async function getGroup(groupId) { return request(`/api/groups/${groupId}`); }
export async function createGroup(payload) {
  return request('/api/groups/create', { method: 'POST', body: JSON.stringify(payload) });
}
export async function joinGroup(groupId) {
  return request(`/api/groups/${groupId}/join`, { method: 'POST', body: JSON.stringify({}) });
}
export async function getGroupMessages(groupId, limit = 50) {
  return request(`/api/groups/${groupId}/messages?limit=${limit}`);
}
export async function sendGroupMessage(groupId, content) {
  return request(`/api/groups/${groupId}/messages`, { method: 'POST', body: JSON.stringify({ content }) });
}
export function createGroupSocket(groupId) {
  const token = getToken();
  const base = API_BASE_URL || window.location.origin;
  const wsBase = base.replace(/^https?/, match => match === 'https' ? 'wss' : 'ws');
  return new WebSocket(`${wsBase}/api/groups/ws/${groupId}?token=${token}`);
}
