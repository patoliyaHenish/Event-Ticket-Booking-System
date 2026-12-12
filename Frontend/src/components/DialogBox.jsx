import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
} from '@mui/material'
import { X } from 'lucide-react'

function DialogBox({
  open,
  onClose,
  title,
  description,
  icon,
  children,
  actions,
  tone = 'primary',
}) {
  const iconColor =
    tone === 'error' ? 'var(--color-error)' : 'var(--color-primary)'

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      slotProps={{
        paper: {
          sx: {
            overflow: 'hidden',
            borderRadius: '20px',
            backgroundColor: 'var(--color-background)',
            color: 'var(--color-text)',
            border: '1px solid var(--color-border)',
            backgroundImage: 'none',
          },
        },
      }}
    >
      <div
        className="flex items-start justify-between gap-4 px-6 py-4"
        style={{
          borderBottom: '2px solid var(--color-primary)',
        }}
      >
        <div className="flex items-center gap-4">
          {icon && (
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
              style={{
                color: iconColor,
                backgroundColor:
                  'color-mix(in srgb, currentColor 12%, transparent)',
              }}
            >
              {icon}
            </div>
          )}
          <div>
            <DialogTitle
              sx={{
                p: 0,
                color: 'var(--color-text)',
                fontWeight: 700,
              }}
            >
              {title}
            </DialogTitle>
            {description && (
              <p
                className="mt-1 text-sm"
                style={{ color: 'var(--color-muted)' }}
              >
                {description}
              </p>
            )}
          </div>
        </div>
        <IconButton
          aria-label="Close dialog"
          onClick={onClose}
          sx={{ color: 'var(--color-muted)' }}
        >
          <X size={20} />
        </IconButton>
      </div>
      <DialogContent sx={{ px: 3, py: 2 }}>{children}</DialogContent>
      <DialogActions
        sx={{
          px: 3,
          py: 2,
          gap: 1,
          borderTop: '1px solid var(--color-border)',
        }}
      >
        {actions}
      </DialogActions>
    </Dialog>
  )
}

export default DialogBox
