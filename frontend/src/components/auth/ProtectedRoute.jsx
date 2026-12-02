import { Link, Navigate, useLocation } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'

// Wrap a page in this to make it login-only.
// <ProtectedRoute role="owner"> also requires an owner account.
export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <p className="py-24 text-center text-sm text-muted">Checking your session...</p>
  }

  // Not logged in: go to the login page, and come back here afterwards
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (role && user.role !== role) {
    return (
      <section className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">This page is for {role} accounts</h1>
        <p className="mt-3 text-sm text-muted">
          You are signed in as a {user.role}. Create an {role} account to use this page.
        </p>
        <Link
          to="/"
          className="mt-8 inline-block rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
        >
          Back to home
        </Link>
      </section>
    )
  }

  return children
}
