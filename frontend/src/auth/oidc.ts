import { UserManager, WebStorageStateStore, type User } from 'oidc-client-ts'

export const CONFIG = {
  issuer: (import.meta.env.VITE_NEON_ISSUER as string | undefined) ??
    (import.meta.env.VITE_STACK_PROJECT_ID ? `https://api.stack-auth.com/api/v1/projects/${import.meta.env.VITE_STACK_PROJECT_ID}` : undefined),
  clientId: (import.meta.env.VITE_NEON_CLIENT_ID as string | undefined) ??
    (import.meta.env.VITE_STACK_PUBLISHABLE_CLIENT_KEY as string | undefined) ?? undefined,
  redirectUri: (import.meta.env.VITE_REDIRECT_URI as string | undefined) ?? undefined,
  scope: ((import.meta.env.VITE_NEON_SCOPE as string | undefined) ?? 'openid profile email'),
}

export function isConfigured() {
  return Boolean(CONFIG.issuer && CONFIG.clientId && CONFIG.redirectUri)
}

let userManager: UserManager | null = null
function getManager(): UserManager {
  if (!isConfigured()) {
    throw new Error('Neon Auth is not configured. Set VITE_NEON_ISSUER, VITE_NEON_CLIENT_ID, and VITE_REDIRECT_URI in your frontend env file.')
  }
  if (!userManager) {
    userManager = new UserManager({
      authority: CONFIG.issuer!,
      client_id: CONFIG.clientId!,
      redirect_uri: CONFIG.redirectUri!,
      response_type: 'code',
      scope: CONFIG.scope,
      loadUserInfo: true,
      userStore: new WebStorageStateStore({ store: window.localStorage }),
    })
  }
  return userManager
}

export async function getUser(): Promise<User | null> {
  try {
    const user = await getManager().getUser()
    return user && !user.expired ? user : null
  } catch {
    return null
  }
}

export function login() {
  return getManager().signinRedirect()
}

export function logout() {
  return getManager().signoutRedirect()
}

export async function handleCallback(): Promise<User> {
  const user = await getManager().signinRedirectCallback()
  return user
}
