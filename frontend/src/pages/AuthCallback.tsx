import { useEffect } from 'react'
import { handleCallback } from '../auth/oidc'
import { useNavigate } from 'react-router-dom'

export default function AuthCallback() {
  const nav = useNavigate()
  useEffect(() => {
    ;(async () => {
      try {
        await handleCallback()
      } finally {
        nav('/')
      }
    })()
  }, [nav])
  return <p>Signing you in…</p>
}
