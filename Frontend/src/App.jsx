import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

import CustomCursor from './components/CustomCursor'
import { useProfileQuery } from './api/authApi'
import Layout from './layout/Layout'
import Auth from './pages/Auth/Auth'
import Home from './pages/Home'
import Events from './pages/Events/Events'
import EventDetails from './pages/Events/EventDetails'
import AdminEvents from './pages/Events/AdminEvents'
import Profile from './pages/Profile'

function AuthRoute({ children }) {
  const { data: profileData, isLoading } = useProfileQuery()

  if (isLoading) return null

  return profileData?.profile ? <Navigate to="/" replace /> : children
}

function ProfileRoute() {
  const { data: profileData, isLoading } = useProfileQuery()

  if (isLoading) return null

  return profileData?.profile ? (
    <Profile />
  ) : (
    <Navigate to="/login" replace />
  )
}

function AdminRoute({ children }) {
  const { data: profileData, isLoading } = useProfileQuery()

  if (isLoading) return null

  return profileData?.profile?.role === 'admin' ? (
    children
  ) : (
    <Navigate to="/" replace />
  )
}

function App() {
  return (
    <>
      <CustomCursor />
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route
              path="/"
              element={<Home />}
            />
            <Route path="/events" element={<Events />} />
            <Route path="/events/:id" element={<EventDetails />} />
            <Route
              path="/admin/events"
              element={
                <AdminRoute>
                  <AdminEvents />
                </AdminRoute>
              }
            />
            <Route
              path="/register"
              element={
                <AuthRoute>
                  <Auth mode="register" />
                </AuthRoute>
              }
            />
            <Route
              path="/login"
              element={
                <AuthRoute>
                  <Auth mode="login" />
                </AuthRoute>
              }
            />
            <Route
              path="/profile"
              element={<ProfileRoute />}
            />
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </>
  )
}

export default App
