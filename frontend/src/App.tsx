import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import HomePage from './pages/HomePage'
import ProfilePage from './pages/ProfilePage'
import { StackHandler, StackProvider, StackTheme } from '@stackframe/react'
import { stackClientApp } from './auth/stack'

export default function App() {
			function HandlerRoutes() {
				const location = window.location
				return <StackHandler app={stackClientApp} location={location.pathname} fullPage />
			}

				function isSignedInByCookie() {
					// Heuristic: Stack Auth sets cookies when signed in; adjust if needed
					return document.cookie && /stack|session|stk/i.test(document.cookie)
				}
				function Guard({ children }: { children: React.ReactNode }) {
					if (!isSignedInByCookie()) {
						window.location.href = '/handler/sign-in'
						return <p>Redirecting…</p>
					}
					return <>{children}</>
				}

			return (
					<BrowserRouter>
						<StackProvider app={stackClientApp}>
							<StackTheme>
								<div className="container">
									<header className="header">
										<NavLink to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
											<h1 style={{ margin: 0, fontSize: '24px', fontWeight: '700' }}>Micro Post</h1>
										</NavLink>
										<div style={{ marginLeft: 'auto' }}>
											<NavLink to="/profile" className="profile-icon">
												<div className="avatar" style={{ width: '32px', height: '32px', fontSize: '12px' }}>
													👤
												</div>
											</NavLink>
										</div>
									</header>
								<Routes>
									<Route path="/handler/*" element={<HandlerRoutes />} />
									<Route path="/" element={<Guard><HomePage /></Guard>} />
									<Route path="/profile" element={<Guard><ProfilePage /></Guard>} />
								</Routes>
							</div>
						</StackTheme>
					</StackProvider>
				</BrowserRouter>
			)
}

