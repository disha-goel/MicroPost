// No-op Stack Auth gate (handled in App.tsx). This component is kept to avoid import errors.
export default function AuthGateStack({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
