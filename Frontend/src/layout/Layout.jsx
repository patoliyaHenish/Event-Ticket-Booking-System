import LocomotiveScroll from 'locomotive-scroll'
import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

import Navbar from '../components/Navbar'
import AdminSidebar from '../components/AdminSidebar'
import Footer from '../components/Footer'
import { useProfileQuery } from '../api/authApi'

function Layout() {
  const [adminMenuOpen, setAdminMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const scroll = new LocomotiveScroll()
    window.__locomotiveScroll = scroll
    return () => {
      delete window.__locomotiveScroll
      scroll.destroy()
    }
  }, [])

  useEffect(() => {
    if (!location.hash) return
    const timer = setTimeout(() => {
      window.__locomotiveScroll?.scrollTo(location.hash, {
        offset: -72,
        duration: 1.1,
      })
    }, 80)
    return () => clearTimeout(timer)
  }, [location.pathname, location.hash])
  const { data } = useProfileQuery()
  const isAdmin = data?.profile?.role === 'admin'

  return (
    <div
      className="flex min-h-screen flex-col overflow-x-hidden pt-[57px]"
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
        className={
          isAdmin
            ? 'w-full flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:ml-64 lg:w-[calc(100%-16rem)]'
            : 'mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12'
        }
      >
        <Outlet />
      </main>
      {!isAdmin && <Footer isAuthenticated={Boolean(data?.profile)} />}
    </div>
  )
}

export default Layout
