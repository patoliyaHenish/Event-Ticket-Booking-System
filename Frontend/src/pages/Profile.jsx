import {
  Avatar,
  Button,
  Typography,
} from '@mui/material'
import { KeyRound, LogOut, Mail } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router-dom'

import ChangePasswordDialog from '../components/ChangePasswordDialog'
import { useSettings } from '../context/settings'
import {
  useLogoutMutation,
  useProfileQuery,
} from '../api/authApi'
import { baseApi } from '../api/baseApi'
import { useDispatch } from 'react-redux'

function Profile() {
  const { theme } = useSettings()
  const { data, isLoading, isError } = useProfileQuery()
  const [logout, logoutState] = useLogoutMutation()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [dialogOpen, setDialogOpen] = useState(false)
  const profile = data?.profile

  if (isLoading) {
    return (
      <section className="flex justify-center py-16">
        <Typography style={{ color: 'var(--color-muted)' }}>
          Loading profile...
        </Typography>
      </section>
    )
  }

  if (isError || !profile) {
    return (
      <section className="flex justify-center py-16">
        <div className="text-center">
          <Typography
            variant="h5"
            fontWeight={700}
            style={{ color: 'var(--color-text)' }}
          >
            Profile unavailable
          </Typography>
          <Button component={Link} to="/login" sx={{ mt: 2 }}>
            Login again
          </Button>
        </div>
      </section>
    )
  }

  const initial = profile.name.trim().charAt(0).toUpperCase()

  const handleLogout = async () => {
    try {
      const result = await logout().unwrap()
      dispatch(baseApi.util.resetApiState())
      toast.success(result.message || 'Logout successful.')
      navigate('/login', { replace: true })
    } catch (requestError) {
      toast.error(
        requestError.data?.message ||
          'Unable to logout. Please try again.',
      )
    }
  }

  return (
    <section className="flex justify-center">
      <div
        className="w-full max-w-lg rounded-3xl border p-8 sm:p-10"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex flex-col items-center text-center">
          <Avatar
            sx={{
              width: 96,
              height: 96,
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-white)',
              fontSize: 40,
              fontWeight: 700,
            }}
          >
            {initial}
          </Avatar>
          <Typography
            variant="h4"
            component="h1"
            fontWeight={700}
            className="mt-5"
            style={{ color: 'var(--color-text)' }}
          >
            {profile.name}
          </Typography>
          <Typography
            className="mt-2 flex items-center gap-2"
            style={{ color: 'var(--color-muted)' }}
          >
            <Mail aria-hidden="true" size={18} />
            {profile.email}
          </Typography>
          <Button
            variant="contained"
            startIcon={<KeyRound size={18} />}
            onClick={() => setDialogOpen(true)}
            sx={{
              mt: 4,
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
            Change password
          </Button>
          <Button
            variant="outlined"
            startIcon={<LogOut size={18} />}
            onClick={handleLogout}
            disabled={logoutState.isLoading}
            sx={{
              mt: 2,
              borderColor: 'var(--color-error)',
              color: 'var(--color-error)',
              '&:hover': {
                borderColor: 'var(--color-error)',
                backgroundColor:
                  'color-mix(in srgb, var(--color-error) 10%, transparent)',
              },
            }}
          >
            {logoutState.isLoading ? 'Logging out...' : 'Logout'}
          </Button>
        </div>
      </div>

      <ChangePasswordDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
      />
    </section>
  )
}

export default Profile
