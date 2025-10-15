import { StackClientApp } from '@stackframe/react'
import { useNavigate } from 'react-router-dom'

export const stackClientApp = new StackClientApp({
  projectId: import.meta.env.VITE_STACK_PROJECT_ID as string,
  publishableClientKey: import.meta.env.VITE_STACK_PUBLISHABLE_CLIENT_KEY as string,
  tokenStore: 'cookie',
  redirectMethod: { useNavigate },
})
