import { Link, NavLink, useNavigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'

const links = [
  { to: '/listings', label: 'Find a place' },
  { to: '/add-property', label: 'List your property' },
  { to: '/roommates', label: 'Find a roommate' },
  { to: '/legal-help', label: 'Legal help' },
  { to: '/heatmap', label: 'Heat Map' },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <header className="border-b border-line bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="text-xl font-extrabold tracking-tight text-brand">
          Simply Tenants
        </Link>

        {/* hidden on phones, visible from the md breakpoint up */}
        <ul className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors hover:text-brand ${
                    isActive ? 'text-brand' : 'text-muted'
                  }`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        {user ? (
          <div className="flex items-center gap-3">
            <span className="hidden text-sm sm:block">
              <span className="font-semibold text-ink">{user.name.split(' ')[0]}</span>
              <span className="ml-2 rounded-full bg-mist px-2 py-0.5 text-xs font-semibold capitalize text-brand">
                {user.role}
              </span>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-brand/50 focus-visible:outline-2 focus-visible:outline-brand"
            >
              Log out
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login" className="px-3 py-2.5 text-sm font-semibold text-ink transition-colors hover:text-brand">
              Sign in
            </Link>
            <Link
              to="/signup"
              className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
            >
              Sign up
            </Link>
          </div>
        )}
      </nav>
    </header>
  )
}
