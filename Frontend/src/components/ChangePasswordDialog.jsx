import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  TextField,
} from '@mui/material'
import { Eye, EyeOff } from 'lucide-react'
import { useFormik } from 'formik'
import { useState } from 'react'
import toast from 'react-hot-toast'
import * as yup from 'yup'

import { useChangePasswordMutation } from '../api/authApi'
import { useSettings } from '../context/settings'

const fieldStyles = {
  mb: 2.5,
  width: '100%',
  '& .MuiInputBase-root': {
    height: 56,
  },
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
  '& .MuiFormHelperText-root': {
    color: 'var(--color-error)',
    minHeight: 20,
    marginTop: '4px',
  },
}

const passwordSchema = yup.object({
  currentPassword: yup
    .string()
    .required('Current password is required.'),
  newPassword: yup
    .string()
    .required('New password is required.')
    .min(6, 'New password must be at least 6 characters.')
    .matches(
      /[A-Z]/,
      'New password must contain at least one uppercase letter.',
    )
    .matches(
      /[0-9]/,
      'New password must contain at least one number.',
    )
    .notOneOf(
      [yup.ref('currentPassword')],
      'New password must be different from current password.',
    ),
})

function ChangePasswordDialog({ open, onClose }) {
  const { theme } = useSettings()
  const [changePassword, changeState] = useChangePasswordMutation()
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)

  const formik = useFormik({
    initialValues: {
      currentPassword: '',
      newPassword: '',
    },
    validationSchema: passwordSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        const result = await changePassword(values).unwrap()
        toast.success(result.message || 'Password changed successfully.')
        resetForm()
        onClose()
      } catch (requestError) {
        toast.error(
          requestError.data?.message ||
            'Unable to change password. Please try again.',
        )
      }
    },
  })

  const handleClose = () => {
    formik.resetForm()
    setShowCurrentPassword(false)
    setShowNewPassword(false)
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="xs"
      PaperProps={{
        sx: {
          backgroundColor: 'var(--color-surface)',
          color: 'var(--color-text)',
          border: '1px solid var(--color-border)',
          borderRadius: '20px',
          backgroundImage: 'none',
        },
      }}
      slotProps={{
        backdrop: {
          sx: {
            backgroundColor:
              'color-mix(in srgb, var(--color-background) 72%, transparent)',
            backdropFilter: 'blur(8px)',
          },
        },
      }}
    >
      <DialogTitle
        fontWeight={700}
        sx={{
          color: 'var(--color-text)',
          borderBottom: '1px solid var(--color-border)',
          backgroundColor: 'var(--color-surface)',
          px: 3,
          py: 2.5,
        }}
      >
        Change password
      </DialogTitle>
      <form onSubmit={formik.handleSubmit} noValidate>
        <DialogContent
          sx={{
            px: 3,
            py: 3,
            backgroundColor: 'var(--color-surface)',
          }}
        >
          <TextField
            fullWidth
            className="w-full"
            id="currentPassword"
            name="currentPassword"
            label="Current password"
            type={showCurrentPassword ? 'text' : 'password'}
            value={formik.values.currentPassword}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.submitCount > 0 &&
              Boolean(formik.errors.currentPassword)
            }
            helperText={
              formik.submitCount > 0
                ? formik.errors.currentPassword
                : ''
            }
            sx={fieldStyles}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={
                        showCurrentPassword
                          ? 'Hide current password'
                          : 'Show current password'
                      }
                      onClick={() =>
                        setShowCurrentPassword((current) => !current)
                      }
                      sx={{ color: 'var(--color-muted)' }}
                    >
                      {showCurrentPassword ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
          <TextField
            fullWidth
            className="w-full"
            id="newPassword"
            name="newPassword"
            label="New password"
            type={showNewPassword ? 'text' : 'password'}
            value={formik.values.newPassword}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.submitCount > 0 &&
              Boolean(formik.errors.newPassword)
            }
            helperText={
              formik.submitCount > 0 ? formik.errors.newPassword : ''
            }
            sx={fieldStyles}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={
                        showNewPassword
                          ? 'Hide new password'
                          : 'Show new password'
                      }
                      onClick={() =>
                        setShowNewPassword((current) => !current)
                      }
                      sx={{ color: 'var(--color-muted)' }}
                    >
                      {showNewPassword ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
        </DialogContent>
        <DialogActions
          sx={{
            borderTop: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-surface)',
            px: 3,
            py: 2,
            gap: 1,
          }}
        >
          <Button
            onClick={handleClose}
            sx={{
              color: 'var(--color-primary)',
              '&:hover': {
                backgroundColor:
                  'color-mix(in srgb, var(--color-primary) 10%, transparent)',
              },
            }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={changeState.isLoading}
            sx={{
              borderRadius: '6px',
              minHeight: 48,
              px: 3,
              py: 1.5,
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
              '&.Mui-disabled': {
                backgroundColor: 'var(--color-border)',
                color: 'var(--color-muted)',
              },
            }}
          >
            {changeState.isLoading ? 'Updating...' : 'Update'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default ChangePasswordDialog
