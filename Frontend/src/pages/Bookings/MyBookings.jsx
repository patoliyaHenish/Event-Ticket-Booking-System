import { Button, Typography } from '@mui/material'
import { CalendarDays, MapPin, Ticket, XCircle } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'

import {
  useCancelBookingMutation,
  useGetMyBookingsQuery,
} from '../../api/bookingApi'
import DialogBox from '../../components/DialogBox'

const formatDate = (value) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))

function MyBookings() {
  const { data, isLoading, isError } = useGetMyBookingsQuery()
  const [cancelBooking, { isLoading: isCancelling }] =
    useCancelBookingMutation()
  const [cancelTarget, setCancelTarget] = useState(null)
  const [now] = useState(() => Date.now())

  const bookings = data?.data?.bookings ?? []

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return
    try {
      await cancelBooking(cancelTarget.id).unwrap()
      toast.success('Booking cancelled and seats restored.')
      setCancelTarget(null)
    } catch (error) {
      toast.error(error?.data?.message || 'Failed to cancel booking.')
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Typography
            component="h1"
            sx={{
              color: 'var(--color-text)',
              fontWeight: 800,
              fontSize: { xs: '1.85rem', sm: '2.25rem' },
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
            }}
          >
            My Bookings
          </Typography>
          <Typography
            className="mt-1.5"
            style={{ color: 'var(--color-muted)' }}
          >
            View your reserved tickets and manage upcoming bookings.
          </Typography>
        </div>
        <Button
          component={Link}
          to="/events"
          variant="outlined"
          sx={{
            borderColor: 'var(--color-border)',
            color: 'var(--color-text)',
          }}
        >
          Browse Events
        </Button>
      </div>

      {isLoading ? (
        <Typography style={{ color: 'var(--color-muted)' }}>
          Loading your bookings...
        </Typography>
      ) : isError ? (
        <Typography style={{ color: 'var(--color-error)' }}>
          Failed to load bookings.
        </Typography>
      ) : bookings.length === 0 ? (
        <div
          className="rounded-2xl border p-10 text-center"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
          }}
        >
          <Ticket
            size={36}
            className="mx-auto mb-3"
            style={{ color: 'var(--color-primary)' }}
          />
          <Typography fontWeight={700} style={{ color: 'var(--color-text)' }}>
            No bookings yet
          </Typography>
          <Typography
            variant="body2"
            className="mt-1"
            style={{ color: 'var(--color-muted)' }}
          >
            Explore upcoming events and book your first ticket.
          </Typography>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled'
            const hasStarted = new Date(booking.event_date).getTime() <= now
            const canCancel = !isCancelled && !hasStarted

            return (
              <div
                key={booking.id}
                className="flex flex-col justify-between rounded-2xl border p-6"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      to={`/events/${booking.event_id}`}
                      className="text-lg font-bold hover:underline"
                      style={{ color: 'var(--color-text)' }}
                    >
                      {booking.event_name}
                    </Link>
                    <span
                      className="rounded-full px-3 py-1 text-xs font-semibold capitalize"
                      style={{
                        color: isCancelled
                          ? 'var(--color-error)'
                          : 'var(--color-success)',
                        backgroundColor: isCancelled
                          ? 'color-mix(in srgb, var(--color-error) 12%, transparent)'
                          : 'color-mix(in srgb, var(--color-success) 12%, transparent)',
                      }}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <div
                    className="mt-3 space-y-1.5 text-sm"
                    style={{ color: 'var(--color-muted)' }}
                  >
                    <p className="flex items-center gap-2">
                      <CalendarDays size={15} aria-hidden="true" />
                      {formatDate(booking.event_date)}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin size={15} aria-hidden="true" />
                      {booking.venue}
                    </p>
                    <p className="flex items-center gap-2">
                      <Ticket size={15} aria-hidden="true" />
                      {booking.tickets}{' '}
                      {booking.tickets === 1 ? 'ticket' : 'tickets'} • Booked{' '}
                      {formatDate(booking.booked_at)}
                    </p>
                    {booking.status_updated_at && (
                      <p
                        className="flex items-center gap-2"
                        style={{ color: isCancelled ? 'var(--color-error)' : 'var(--color-muted)' }}
                      >
                        <XCircle size={15} aria-hidden="true" />
                        {isCancelled ? 'Cancelled at' : 'Status updated'}{' '}
                        {formatDate(booking.status_updated_at)}
                      </p>
                    )}
                  </div>
                </div>

                <div
                  className="mt-5 flex items-center justify-between border-t pt-4"
                  style={{ borderColor: 'var(--color-border)' }}
                >
                  <span
                    className="text-lg font-bold"
                    style={{ color: 'var(--color-primary)' }}
                  >
                    ₹{Number(booking.total_price).toFixed(2)}
                  </span>

                  {canCancel && (
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      startIcon={<XCircle size={16} />}
                      onClick={() => setCancelTarget(booking)}
                    >
                      Cancel Booking
                    </Button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <DialogBox
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel booking?"
        tone="error"
        icon={<XCircle size={24} />}
        actions={
          <>
            <Button onClick={() => setCancelTarget(null)}>Keep</Button>
            <Button
              variant="contained"
              color="error"
              disabled={isCancelling}
              onClick={handleConfirmCancel}
            >
              {isCancelling ? 'Cancelling...' : 'Confirm Cancel'}
            </Button>
          </>
        }
      >
        <Typography style={{ color: 'var(--color-text)' }}>
          Cancel {cancelTarget?.tickets} ticket(s) for{' '}
          <strong>{cancelTarget?.event_name}</strong>? Seats will be restored.
        </Typography>
      </DialogBox>
    </section>
  )
}

export default MyBookings
