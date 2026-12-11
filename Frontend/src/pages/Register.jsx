import {
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  TextField,
} from '@mui/material'
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
} from 'lucide-react'
import { useFormik } from 'formik'
import { useState } from 'react'
import toast from 'react-hot-toast'
import * as yup from 'yup'

import { useRegisterMutation } from '../api/authApi'
import registerBackground from '../assets/register-bg.mp4'
import { useSettings } from '../context/settings'

const validationSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required('Name is required.')
    .min(2, 'Name must be at least 2 characters.'),
  email: yup
    .string()
    .trim()
    .email('Enter a valid email address.')
    .required('Email is required.'),
  password: yup
    .string()
    .required('Password is required.')
    .min(6, 'Password must be at least 6 characters.')
    .matches(
      /[A-Z]/,
      'Password must contain at least one uppercase letter.',
    )
    .matches(
      /[0-9]/,
      'Password must contain at least one number.',
    ),
})

const getFieldStyles = () => ({
  mb: 2.5,
  '& .MuiInputBase-input': {
    color: 'var(--color-text)',
  },
  '& .MuiInputLabel-root': {
    color: 'var(--color-muted)',
  },
  '& .MuiOutlinedInput-root': {
    borderRadius: '6px',
    backgroundColor: 'var(--color-surface)',
    '& fieldset': {
      borderColor: 'var(--color-border)',
    },
    '&:hover fieldset': {
      borderColor: 'var(--color-primary-light)',
    },
    '&.Mui-focused fieldset': {
      borderColor: 'var(--color-primary)',
    },
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: 'var(--color-primary)',
  },
})

function Register() {
  const { theme } = useSettings()
  const [showPassword, setShowPassword] = useState(false)
  const [registerUser, { isLoading, reset }] = useRegisterMutation()

  const formik = useFormik({
    initialValues: {
      name: '',
      email: '',
      password: '',
    },
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        const result = await registerUser(values).unwrap()
        toast.success(result.message || 'Registration successful.')
        resetForm()
      } catch (requestError) {
        toast.error(
          requestError.data?.message ||
            'Unable to register. Please try again.',
        )
      } finally {
        reset()
      }
    },
  })

  return (
    <section className="fixed inset-x-0 bottom-0 top-[73px] flex items-center justify-center overflow-hidden px-4 sm:px-6">
      <video
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
      >
        <source src={registerBackground} type="video/mp4" />
      </video>
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(135deg, color-mix(in srgb, var(--color-background) 82%, transparent), color-mix(in srgb, var(--color-primary-dark) 58%, transparent))',
        }}
      />
      <div
        className="relative z-10 w-full max-w-sm overflow-hidden rounded-3xl border sm:max-w-md"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <form
          className="p-6 sm:p-10 lg:p-12"
          onSubmit={formik.handleSubmit}
          noValidate
        >
          <div className="mb-10">
            <span
              className="mb-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider"
              style={{
                backgroundColor:
                  'color-mix(in srgb, var(--color-primary) 8%, transparent)',
                color: 'var(--color-primary)',
              }}
            >
              Join Event Tickets
            </span>
            <h1
              className="text-3xl font-bold sm:text-4xl"
              style={{ color: 'var(--color-text)' }}
            >
              Create your account
            </h1>
            <p
              className="mt-2 text-sm"
              style={{ color: 'var(--color-muted)' }}
            >
              Register to discover and book event tickets.
            </p>
          </div>

          <div className="flex flex-col">
            <TextField
              fullWidth
              id="name"
              name="name"
              label={
                <span>
                  Full name{' '}
                  <span style={{ color: 'var(--color-error)' }}>*</span>
                </span>
              }
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.submitCount > 0 && Boolean(formik.errors.name)
              }
              helperText={
                formik.submitCount > 0 ? formik.errors.name : ''
              }
              autoComplete="name"
              sx={getFieldStyles()}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <UserRound
                        aria-hidden="true"
                        size={20}
                        style={{ color: 'var(--color-muted)' }}
                      />
                    </InputAdornment>
                  ),
                },
              }}
            />

            <TextField
              fullWidth
              id="email"
              name="email"
              label={
                <span>
                  Email address{' '}
                  <span style={{ color: 'var(--color-error)' }}>*</span>
                </span>
              }
              type="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.submitCount > 0 && Boolean(formik.errors.email)
              }
              helperText={
                formik.submitCount > 0 ? formik.errors.email : ''
              }
              autoComplete="email"
              sx={getFieldStyles()}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Mail
                        aria-hidden="true"
                        size={20}
                        style={{ color: 'var(--color-muted)' }}
                      />
                    </InputAdornment>
                  ),
                },
              }}
            />

            <TextField
              fullWidth
              id="password"
              name="password"
              label={
                <span>
                  Password{' '}
                  <span style={{ color: 'var(--color-error)' }}>*</span>
                </span>
              }
              type={showPassword ? 'text' : 'password'}
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.submitCount > 0 &&
                Boolean(formik.errors.password)
              }
              helperText={
                formik.submitCount > 0 ? formik.errors.password : ''
              }
              autoComplete="new-password"
              sx={getFieldStyles()}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockKeyhole
                        aria-hidden="true"
                        size={20}
                        style={{ color: 'var(--color-muted)' }}
                      />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <IconButton
                      aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                      }
                      onClick={() => setShowPassword((current) => !current)}
                      edge="end"
                      style={{ color: 'var(--color-muted)' }}
                    >
                      {showPassword ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </IconButton>
                  ),
                },
              }}
            />

            <Button
              fullWidth
              type="submit"
              variant="contained"
              size="large"
              disabled={isLoading}
              sx={{
                py: 1.5,
                mt: 1,
                backgroundColor:
                  theme === 'dark'
                    ? 'var(--color-primary-dark)'
                    : 'var(--color-primary)',
                color: '#FFFFFF',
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
              {isLoading ? (
                <>
                  <CircularProgress color="inherit" size={20} />
                  <span className="ml-2">Creating account...</span>
                </>
              ) : (
                'Create account'
              )}
            </Button>
          </div>
        </form>
      </div>
    </section>
  )
}

export default Register
