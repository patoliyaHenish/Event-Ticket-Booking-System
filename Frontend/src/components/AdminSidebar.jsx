import { Drawer } from '@mui/material'
import { LayoutDashboard, UserRound } from 'lucide-react'
import { NavLink } from 'react-router-dom'

import { useProfileQuery } from '../api/authApi'

const links = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'Profile', to: '/profile', icon: UserRound },
]

function SidebarContent({ onNavigate }) {
  return (
    <>
      <p
        className="mb-5 px-3 text-xs font-bold uppercase tracking-wider"
        style={{ color: 'var(--color-muted)' }}
      >
        Admin menu
      </p>
      <nav className="space-y-2">
        {links.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-xl px-3 py-3 font-medium transition-colors"
            style={({ isActive }) => ({
              backgroundColor: isActive
                ? 'color-mix(in srgb, var(--color-primary) 12%, transparent)'
                : 'transparent',
              color: isActive
                ? 'var(--color-primary)'
                : 'var(--color-text)',
            })}
          >
            <Icon aria-hidden="true" size={20} />
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  )
}

function AdminSidebar({ mobileOpen, onMobileClose }) {
  const { data } = useProfileQuery()
  const isAdmin = data?.profile?.role === 'admin'

  if (!isAdmin) return null

  return (
    <>
      <aside
        className="fixed bottom-0 left-0 top-[73px] hidden w-64 border-r px-4 py-6 lg:block"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
        aria-label="Admin navigation"
      >
        <SidebarContent />
      </aside>
      <Drawer
        anchor="left"
        open={mobileOpen}
        onClose={onMobileClose}
        sx={{
          display: { xs: 'block', lg: 'none' },
          '& .MuiDrawer-paper': {
            top: '73px',
            height: 'calc(100% - 73px)',
            width: 256,
            backgroundColor: 'var(--color-surface)',
            color: 'var(--color-text)',
            backgroundImage: 'none',
            borderRight: '1px solid var(--color-border)',
            px: 2,
            py: 3,
            boxShadow: 'none',
          },
          '& .MuiBackdrop-root': {
            top: '73px',
          },
        }}
        slotProps={{
          backdrop: {
            sx: { top: '73px' },
          },
        }}
      >
        <SidebarContent onNavigate={onMobileClose} />
      </Drawer>
    </>
  )
}

export default AdminSidebar
