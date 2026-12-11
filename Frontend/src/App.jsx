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

function AuthRoute({ children }) {
  const { data: profileData, isLoading } = useProfileQuery()

  if (isLoading) return null

  return profileData?.profile ? <Navigate to="/" replace /> : children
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
              element={
                <h1
                  className="text-3xl font-bold"
                  style={{ color: 'var(--color-text)' }}
                >
                  Event Ticket Booking
                </h1>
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
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </>
  )
}

export default App
