import { useEffect, useState } from 'react'
import { getUser, login, isConfigured } from './oidc'

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<'checking' | 'ready'>('checking')

  useEffect(() => {
    let mounted = true
    ;(async () => {
      if (!isConfigured()) {
        // Do not attempt login; show a helpful message
        setStatus('ready')
        return
      }
      const user = await getUser()
      if (!mounted) return
      if (!user) {
        await login()
        return
      }
      setStatus('ready')
    })()
    return () => {
      mounted = false
    }
  }, [])

  if (status === 'checking') return <p>Redirecting to login…</p>
  if (!isConfigured()) {
    return (
      <div>
        <h2>Neon Auth not configured</h2>
        <p>
          Set VITE_NEON_ISSUER, VITE_NEON_CLIENT_ID, and VITE_REDIRECT_URI in frontend/.env.local based on Neon
          dashboard, then restart the dev server.
        </p>
      </div>
    )
  }
  return <>{children}</>
}
