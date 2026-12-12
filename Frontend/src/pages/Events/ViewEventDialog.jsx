import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material'

import { getEventImageUrl } from '../../utils/eventImage'

const formatDate = (value) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))

function Detail({ label, value }) {
  return (
    <div>
      <Typography
        variant="caption"
        style={{ color: 'var(--color-muted)' }}
      >
        {label}
      </Typography>
      <Typography
        fontWeight={600}
        style={{ color: 'var(--color-text)' }}
      >
        {value}
      </Typography>
    </div>
  )
}

function ViewEventDialog({ event, onClose }) {
  return (
    <Dialog
      open={Boolean(event)}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: {
          sx: {
            backgroundColor: 'var(--color-background)',
            color: 'var(--color-text)',
            borderRadius: '20px',
            backgroundImage: 'none',
          },
        },
      }}
    >
      <DialogTitle
        fontWeight={700}
        style={{
          color: 'var(--color-text)',
          borderBottom: '2px solid var(--color-primary)',
          paddingBottom: 8,
        }}
      >
        View event
      </DialogTitle>
      <DialogContent sx={{ pt: 3 }}>
        {event && (
          <div className="grid gap-5 pt-5 sm:grid-cols-2">
            {event.image_url && (
              <div className="sm:col-span-2">
                <img
                  src={getEventImageUrl(event.image_url)}
                  alt={event.name}
                  className="h-52 w-full rounded-xl object-cover"
                />
              </div>
            )}
            <Detail label="Event code" value={event.event_code} />
            <Detail label="Event name" value={event.name} />
            <Detail label="Venue" value={event.venue} />
            <Detail label="Category" value={event.category} />
            <Detail
              label="Event date"
              value={formatDate(event.event_date)}
            />
            <Detail
              label="Ticket price"
              value={`₹${Number(event.ticket_price).toFixed(2)}`}
            />
            <Detail
              label="Available seats"
              value={event.seats_available}
            />
            <Detail
              label="Status"
              value={
                <span className="capitalize">
                  {event.status ?? 'active'}
                </span>
              }
            />
            <Detail
              label="Status updated at"
              value={
                event.status_updated_at
                  ? formatDate(event.status_updated_at)
                  : '—'
              }
            />
            <Detail
              label="Created at"
              value={formatDate(event.created_at)}
            />
            <Detail
              label="Updated at"
              value={formatDate(event.updated_at)}
            />
          </div>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button
          onClick={onClose}
          sx={{
            color: 'var(--color-primary)',
            '&:hover': {
              backgroundColor:
                'color-mix(in srgb, var(--color-primary) 10%, transparent)',
            },
          }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ViewEventDialog
