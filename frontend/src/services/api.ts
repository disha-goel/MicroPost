const BASE = '/api'

type LocalUser = { id: string; username: string }

function randomUsername() {
  const n = Math.random().toString(36).slice(2, 8)
  return `guest-${n}`
}

async function ensureLocalUser(): Promise<LocalUser> {
  const key = 'mt_user'
  try {
    const cached = localStorage.getItem(key)
    if (cached) return JSON.parse(cached) as LocalUser
  } catch {
    // ignore read errors (e.g., storage disabled)
    void 0
  }

  // Create a new local user
  const username = randomUsername()
  const user = await http('/users', {
    method: 'POST',
    body: JSON.stringify({ username }),
  })
  const lu: LocalUser = { id: user.id, username: user.username }
  try {
    localStorage.setItem(key, JSON.stringify(lu))
  } catch {
    // ignore write errors
    void 0
  }
  return lu
}
async function authHeader() {
  try {
    const raw = localStorage.getItem('oidc.user:' + (import.meta.env.VITE_NEON_ISSUER as string) + ':' + (import.meta.env.VITE_NEON_CLIENT_ID as string))
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    const token: string | undefined = parsed?.access_token
    return token ? { Authorization: `Bearer ${token}` } : {}
  } catch {
    return {}
  }
}

async function http(path: string, init?: RequestInit) {
  const hdr = new Headers(init?.headers || {})
  hdr.set('Content-Type', 'application/json')
  const extra = await authHeader()
  Object.entries(extra).forEach(([k, v]) => hdr.set(k, String(v)))
  const res = await fetch(BASE + path, { headers: hdr, ...init })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `HTTP ${res.status}`)
  }
  const ct = res.headers.get('content-type') || ''
  if (ct.includes('application/json')) return res.json()
  return null
}

export async function listMessages() {
  return http('/messages')
}

export async function createMessage(input: { content: string }) {
  // Fallback: include authorId from a local user if no auth token present
  const hasAuth = Object.keys(await authHeader()).length > 0
  const body: { content: string; authorId?: string } = { content: input.content }
  if (!hasAuth) {
    const local = await ensureLocalUser()
    body.authorId = local.id
  }
  return http('/messages', { method: 'POST', body: JSON.stringify(body) })
}

export async function likeMessage(messageId: string) {
  const hasAuth = Object.keys(await authHeader()).length > 0
  const body: { messageId: string; userId?: string } = { messageId }
  if (!hasAuth) {
    const local = await ensureLocalUser()
    body.userId = local.id
  }
  return http('/reactions/like', { method: 'POST', body: JSON.stringify(body) })
}

export async function dislikeMessage(messageId: string) {
  const hasAuth = Object.keys(await authHeader()).length > 0
  const body: { messageId: string; userId?: string } = { messageId }
  if (!hasAuth) {
    const local = await ensureLocalUser()
    body.userId = local.id
  }
  return http('/reactions/dislike', { method: 'POST', body: JSON.stringify(body) })
}

export async function clearReaction(messageId: string) {
  const hasAuth = Object.keys(await authHeader()).length > 0
  const body: { messageId: string; userId?: string } = { messageId }
  if (!hasAuth) {
    const local = await ensureLocalUser()
    body.userId = local.id
  }
  return http('/reactions/clear', { method: 'POST', body: JSON.stringify(body) })
}

export async function updateUsername(userId: string, username: string) {
  return http(`/users/${userId}`, {
    method: 'PUT',
    body: JSON.stringify({ username }),
  })
}
