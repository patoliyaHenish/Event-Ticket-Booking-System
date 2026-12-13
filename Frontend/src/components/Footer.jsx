import { Ticket } from 'lucide-react'
import { Link } from 'react-router-dom'

const CURRENT_YEAR = new Date().getFullYear()

function Footer({ isAuthenticated = false }) {
  const year = CURRENT_YEAR

  return (
    <footer
      className="border-t px-6 py-8"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
        color: 'var(--color-muted)',
      }}
    >
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
        <Link
          to="/"
          className="flex items-center gap-2 text-base font-bold"
          style={{ color: 'var(--color-text)' }}
        >
          <Ticket
            size={20}
            aria-hidden="true"
            style={{ color: 'var(--color-primary)' }}
          />
          Event Tickets
        </Link>

        <div className="flex flex-wrap items-center gap-6 text-sm font-medium">
          <Link to="/" className="transition-colors hover:underline">
            Home
          </Link>
          <Link to="/events" className="transition-colors hover:underline">
            Events
          </Link>
          {!isAuthenticated && (
            <Link to="/login" className="transition-colors hover:underline">
              Login
            </Link>
          )}
        </div>

        <p className="text-xs">
          © {year} Event Tickets. All rights reserved.
        </p>
      </div>
    </footer>
  )
}

export default Footer
