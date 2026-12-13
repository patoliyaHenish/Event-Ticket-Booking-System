import {
  Button,
  Drawer,
  IconButton,
  Switch,
  Tooltip,
  Typography,
} from '@mui/material'
import { Menu, Settings, Ticket, UserRound, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useState } from 'react'

import { useProfileQuery } from '../api/authApi'
import { useSettings } from '../context/settings'

function Navbar({
  adminMenuOpen,
  onAdminMenuOpen,
  onAdminMenuClose,
}) {
  const [settingsOpen, setSettingsOpen] = useState(false)
  const { data: profileData } = useProfileQuery()
  const {
    theme,
    setTheme,
    showCustomCursor,
    setShowCustomCursor,
  } = useSettings()
  const profile = profileData?.profile
  const initial = profile?.name?.trim()?.charAt(0).toUpperCase()
  const isAdmin = profile?.role === 'admin'

  return (
    <>
      <nav
        className="flex items-center justify-between border-b px-6 py-2.5"
        aria-label="Main navigation"
        style={{
          backgroundColor: 'var(--color-background)',
          borderColor: 'var(--color-border)',
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1250,
        }}
      >
        <div className="flex items-center gap-2">
          {isAdmin && (
            <IconButton
              type="button"
              aria-label={
                adminMenuOpen ? 'Close admin menu' : 'Open admin menu'
              }
              onClick={
                adminMenuOpen
                  ? () => onAdminMenuClose()
                  : () => onAdminMenuOpen()
              }
              sx={{ display: { xs: 'inline-flex', lg: 'none' } }}
              style={{ color: 'var(--color-text)' }}
            >
              {adminMenuOpen ? <X /> : <Menu />}
            </IconButton>
          )}
          <Link
            to="/"
            style={{ color: 'var(--color-text)' }}
            className={
              isAdmin
                ? 'hidden items-center gap-2 text-xl font-bold sm:flex'
                : 'flex items-center gap-2 text-xl font-bold'
            }
          >
            <Ticket
              aria-hidden="true"
              style={{ color: 'var(--color-primary)' }}
            />
            Event Tickets
          </Link>
          {isAdmin && (
            <span
              className="rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider"
              style={{
                backgroundColor:
                  'color-mix(in srgb, var(--color-accent) 18%, transparent)',
                color: 'var(--color-accent)',
                border:
                  '1px solid color-mix(in srgb, var(--color-accent) 45%, transparent)',
              }}
            >
              Admin
            </span>
          )}
        </div>
        <div className="hidden items-center gap-6 text-sm font-semibold md:flex">
          <Link
            to="/"
            style={{ color: 'var(--color-text)' }}
            className="transition-colors hover:underline"
          >
            Home
          </Link>
          <Link
            to="/events"
            style={{ color: 'var(--color-text)' }}
            className="transition-colors hover:underline"
          >
            Events
          </Link>
          {profile && (
            <Link
              to="/bookings"
              style={{ color: 'var(--color-text)' }}
              className="transition-colors hover:underline"
            >
              My Bookings
            </Link>
          )}
          <Link
            to="/#about-us"
            style={{ color: 'var(--color-text)' }}
            className="transition-colors hover:underline"
          >
            About Us
          </Link>
          <Link
            to="/#contact-us"
            style={{ color: 'var(--color-text)' }}
            className="transition-colors hover:underline"
          >
            Contact Us
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Tooltip title="Site settings">
            <IconButton
              aria-label="Open site settings"
              onClick={() => setSettingsOpen(true)}
              style={{ color: 'var(--color-text)' }}
            >
              <Settings />
            </IconButton>
          </Tooltip>
          {initial ? (
            <div className="flex items-center gap-2">
              <Tooltip title={profile.name}>
                <IconButton
                  component={Link}
                  to="/profile"
                  aria-label={`Open ${profile.name} profile`}
                  sx={{
                    width: 40,
                    height: 40,
                    backgroundColor: 'var(--color-primary)',
                    color: 'var(--color-white)',
                    '&:hover': {
                      backgroundColor: 'var(--color-primary-dark)',
                    },
                  }}
                >
                  {initial}
                </IconButton>
              </Tooltip>
            </div>
          ) : (
            <>
              <Button
                component={Link}
                to="/login"
                variant="contained"
                sx={{
                  display: { xs: 'none', sm: 'inline-flex' },
                  backgroundColor:
                    theme === 'dark'
                      ? 'var(--color-primary-dark)'
                      : 'var(--color-primary)',
                  color: 'var(--color-white)',
                  boxShadow: 'none',
                  '&:hover': {
                    backgroundColor:
                      theme === 'dark'
                        ? 'var(--color-primary)'
                        : 'var(--color-primary-dark)',
                    boxShadow: 'none',
                  },
                }}
              >
                Login
              </Button>
              <IconButton
                component={Link}
                to="/login"
                aria-label="Login"
                sx={{
                  display: { xs: 'inline-flex', sm: 'none' },
                }}
                style={{ color: 'var(--color-text)' }}
              >
                <UserRound />
              </IconButton>
            </>
          )}
        </div>
      </nav>

      <Drawer
        anchor="right"
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        sx={{
          '& .MuiDrawer-paper': {
            top: '57px',
            height: 'calc(100% - 57px)',
          },
          '& .MuiBackdrop-root': {
            top: '57px',
          },
        }}
        PaperProps={{
          sx: {
            width: { xs: '100%', sm: 380 },
            backgroundColor: 'var(--color-surface)',
            color: 'var(--color-text)',
            backgroundImage: 'none',
          },
        }}
      >
        <div
          className="min-h-full p-6"
          style={{
            background:
              'linear-gradient(160deg, var(--color-surface), var(--color-background))',
          }}
        >
          <div
            className="mb-8 rounded-2xl border p-5"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--color-primary) 10%, transparent)',
              borderColor: 'color-mix(in srgb, var(--color-primary) 28%, transparent)',
            }}
          >
            <div className="flex items-center justify-between gap-4">
              <Typography
                variant="h5"
                component="h2"
                fontWeight={700}
                style={{ color: 'var(--color-text)' }}
              >
                Site settings
              </Typography>
              <IconButton
                aria-label="Close site settings"
                onClick={() => setSettingsOpen(false)}
                className="sm:hidden"
                style={{ color: 'var(--color-text)' }}
              >
                <X />
              </IconButton>
            </div>
            <Typography
              className="mt-2"
              style={{ color: 'var(--color-muted)' }}
            >
              Personalize your event booking experience.
            </Typography>
          </div>

          <div
            className="flex items-center justify-between rounded-xl border p-4"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div>
              <Typography
                fontWeight={600}
                style={{ color: 'var(--color-text)' }}
              >
                Dark theme
              </Typography>
              <Typography
                variant="body2"
                style={{ color: 'var(--color-muted)' }}
              >
                Use a darker color palette.
              </Typography>
            </div>
            <Switch
              checked={theme === 'dark'}
              onChange={(event) =>
                setTheme(event.target.checked ? 'dark' : 'light')
              }
              inputProps={{ 'aria-label': 'Toggle dark theme' }}
              sx={{
                '& .MuiSwitch-switchBase.Mui-checked': {
                  color: 'var(--color-primary)',
                },
                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                  backgroundColor: 'var(--color-primary)',
                },
              }}
            />
          </div>

          <div
            className="mt-4 flex items-center justify-between rounded-xl border p-4"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div>
              <Typography
                fontWeight={600}
                style={{ color: 'var(--color-text)' }}
              >
                Custom cursor
              </Typography>
              <Typography
                variant="body2"
                style={{ color: 'var(--color-muted)' }}
              >
                Show the custom pointer on desktop.
              </Typography>
            </div>
            <Switch
              checked={showCustomCursor}
              onChange={(event) =>
                setShowCustomCursor(event.target.checked)
              }
              inputProps={{ 'aria-label': 'Toggle custom cursor' }}
              sx={{
                '& .MuiSwitch-switchBase.Mui-checked': {
                  color: 'var(--color-primary)',
                },
                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                  backgroundColor: 'var(--color-primary)',
                },
              }}
            />
          </div>
        </div>
      </Drawer>
    </>
  )
}

export default Navbar
