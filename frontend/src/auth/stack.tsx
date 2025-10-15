import { StackProvider, useSession } from '@stackframe/stack-react'
import type { PropsWithChildren } from 'react'

const projectId = import.meta.env.VITE_STACK_PROJECT_ID as string
const publishableClientKey = import.meta.env.VITE_STACK_PUBLISHABLE_CLIENT_KEY as string

export function AppStackProvider({ children }: PropsWithChildren) {
  if (!projectId || !publishableClientKey) {
    return (
      <div style={{ padding: 16 }}>
        <h2>Stack Auth not configured</h2>
        <p>Set VITE_STACK_PROJECT_ID and VITE_STACK_PUBLISHABLE_CLIENT_KEY in frontend/.env and restart dev server.</p>
      </div>
    )
  }
  return (
    <StackProvider projectId={projectId} publishableClientKey={publishableClientKey}>
      {children}
    </StackProvider>
  )
}

export function useAuthSession() {
  return useSession()
}
