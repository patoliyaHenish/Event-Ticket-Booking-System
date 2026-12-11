import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

import CustomCursor from './components/CustomCursor'
import Layout from './layout/Layout'
import Auth from './pages/Auth/Auth'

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
            <Route path="/register" element={<Auth mode="register" />} />
            <Route path="/login" element={<Auth mode="login" />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </>
  )
}

export default App
