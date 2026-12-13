import { Drawer } from '@mui/material'
import {
  CalendarDays,
  LayoutDashboard,
  Ticket,
  UserRound,
  Users,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

import { useProfileQuery } from '../api/authApi'

const links = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Events', to: '/admin/events', icon: CalendarDays },
  { label: 'Bookings', to: '/admin/bookings', icon: Ticket },
  { label: 'Users', to: '/admin/users', icon: Users },
  { label: 'Profile', to: '/profile', icon: UserRound },
]

function SidebarContent({ onNavigate }) {
  return (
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
  )
}

function AdminSidebar({ mobileOpen, onMobileClose }) {
  const { data } = useProfileQuery()
  const isAdmin = data?.profile?.role === 'admin'

  if (!isAdmin) return null

  return (
    <>
      <aside
        className="fixed bottom-0 left-0 top-[57px] hidden w-64 border-r px-4 py-6 lg:block"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          position: 'fixed',
          zIndex: 1200,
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
            top: '57px',
            height: 'calc(100% - 57px)',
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
            top: '57px',
          },
        }}
        slotProps={{
          backdrop: {
            sx: { top: '57px' },
          },
        }}
      >
        <SidebarContent onNavigate={onMobileClose} />
      </Drawer>
    </>
  )
}

export default AdminSidebar
