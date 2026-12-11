import { Outlet } from 'react-router-dom'
import { useState } from 'react'

import Navbar from '../components/Navbar'
import AdminSidebar from '../components/AdminSidebar'
import { useProfileQuery } from '../api/authApi'

function Layout() {
  const [adminMenuOpen, setAdminMenuOpen] = useState(false)
  const { data } = useProfileQuery()
  const isAdmin = data?.profile?.role === 'admin'

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: 'var(--color-background)' }}
    >
      <Navbar
        adminMenuOpen={adminMenuOpen}
        onAdminMenuOpen={() => setAdminMenuOpen(true)}
        onAdminMenuClose={() => setAdminMenuOpen(false)}
      />
      <AdminSidebar
        mobileOpen={adminMenuOpen}
        onMobileClose={() => setAdminMenuOpen(false)}
      />
      <main
        className={`mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 ${isAdmin ? 'lg:ml-64' : ''}`}
      >
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
