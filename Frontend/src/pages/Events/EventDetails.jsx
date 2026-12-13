import { Button, TextField, Typography } from '@mui/material'
import { ArrowLeft, CalendarDays, MapPin, Ticket } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'

import { useProfileQuery } from '../../api/authApi'
import { useBookTicketsMutation } from '../../api/bookingApi'
import { useGetEventQuery } from '../../api/eventApi'
import { getEventImageUrl } from '../../utils/eventImage'

const formatDate = (value) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(value))

function EventDetails() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [tickets, setTickets] = useState(1)
  const [now] = useState(() => Date.now())
  const { data, isLoading, isError } = useGetEventQuery(id)
  const { data: profileData } = useProfileQuery()
  const [bookTickets, { isLoading: isBooking }] = useBookTicketsMutation()
  const event = data?.event
  const isAuthenticated = Boolean(profileData?.profile)

  if (isLoading) {
    return <Typography>Loading event...</Typography>
  }

  if (isError || !event) {
    return (
      <section className="text-center">
        <Typography variant="h5" fontWeight={700}>
          Event not found
        </Typography>
        <Button component={Link} to="/events" sx={{ mt: 2 }}>
          Back to events
        </Button>
      </section>
    )
  }

  const hasStarted = new Date(event.event_date).getTime() <= now
  const isInactive = event.status && event.status !== 'active'
  const isSoldOut = event.seats_available <= 0
  const canBook = !hasStarted && !isInactive && !isSoldOut

  const handleBook = async (e) => {
    e.preventDefault()

    if (!isAuthenticated) {
      toast.error('Please login to book tickets.')
      navigate('/login', { state: { from: location.pathname } })
      return
    }

    const quantity = Number(tickets)
    if (!Number.isInteger(quantity) || quantity < 1) {
      toast.error('Please enter a valid whole number of tickets.')
      return
    }

    if (quantity > event.seats_available) {
      toast.error('Requested tickets exceed available seats.')
      return
    }

    try {
      await bookTickets({ eventId: event.id, tickets: quantity }).unwrap()
      toast.success('Tickets booked successfully!')
      setTickets(1)
    } catch (error) {
      toast.error(error?.data?.message || 'Failed to book tickets.')
    }
  }

  return (
    <section className="flex justify-center">
      <div
        className="w-full max-w-3xl overflow-hidden rounded-3xl border shadow-xl"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        {/* Event Banner */}
        <div className="relative">
          {event.image_url ? (
            <img
              src={getEventImageUrl(event.image_url)}
              alt={event.name}
              className="h-64 w-full object-cover sm:h-80"
            />
          ) : (
            <div
              className="flex h-56 w-full items-center justify-center sm:h-64"
              style={{
                background:
                  'linear-gradient(135deg, color-mix(in srgb, var(--color-primary) 20%, var(--color-background)), color-mix(in srgb, #ec4899 14%, var(--color-background)))',
                color: 'var(--color-primary)',
              }}
            >
              <Ticket size={56} aria-hidden="true" />
            </div>
          )}
          <div className="absolute left-5 top-5 flex flex-wrap items-center gap-2">
            <span
              className="rounded-full px-3.5 py-1 text-xs font-bold backdrop-blur-md"
              style={{
                color: 'var(--color-primary)',
                backgroundColor:
                  'color-mix(in srgb, var(--color-surface) 88%, transparent)',
                border: '1px solid var(--color-border)',
              }}
            >
              {event.category}
            </span>
            <span
              className="rounded-full px-3.5 py-1 text-xs font-bold capitalize backdrop-blur-md"
              style={{
                color:
                  event.status === 'cancelled'
                    ? 'var(--color-error)'
                    : event.status === 'completed'
                      ? 'var(--color-muted)'
                      : 'var(--color-success)',
                backgroundColor:
                  'color-mix(in srgb, var(--color-surface) 88%, transparent)',
                border: '1px solid var(--color-border)',
              }}
            >
              {event.status ?? 'active'}
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-10">
          <Typography
            component="h1"
            sx={{
              color: 'var(--color-text)',
              fontWeight: 800,
              fontSize: { xs: '1.75rem', sm: '2.35rem' },
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
            }}
          >
            {event.name}
          </Typography>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              {
                icon: CalendarDays,
                label: 'Date & Time',
                value: formatDate(event.event_date),
              },
              {
                icon: MapPin,
                label: 'Venue',
                value: event.venue,
              },
              {
                icon: Ticket,
                label: 'Availability',
                value: `${event.seats_available} seats available`,
              },
            ].map(({ icon: Icon, label, value }) => (
              <div
                key={label}
                className="flex items-center gap-3.5 rounded-2xl border p-4"
                style={{
                  backgroundColor: 'var(--color-background)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor:
                      'color-mix(in srgb, var(--color-primary) 14%, transparent)',
                    color: 'var(--color-primary)',
                  }}
                >
                  <Icon size={20} aria-hidden="true" />
                </div>
                <div>
                  <p
                    className="text-xs font-semibold"
                    style={{ color: 'var(--color-muted)' }}
                  >
                    {label}
                  </p>
                  <p
                    className="text-sm font-bold"
                    style={{ color: 'var(--color-text)' }}
                  >
                    {value}
                  </p>
                </div>
              </div>
            ))}

            <div
              className="flex items-center justify-between rounded-2xl border p-4"
              style={{
                backgroundColor: 'var(--color-background)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div>
                <p
                  className="text-xs font-semibold"
                  style={{ color: 'var(--color-muted)' }}
                >
                  Ticket Price
                </p>
                <p
                  className="text-xl font-extrabold"
                  style={{ color: 'var(--color-primary)' }}
                >
                  ₹{Number(event.ticket_price).toFixed(2)}
                </p>
              </div>
            </div>
          </div>

        <form
          onSubmit={handleBook}
          className="mt-8 rounded-2xl border p-6"
          style={{
            backgroundColor: 'var(--color-background)',
            borderColor: 'var(--color-border)',
          }}
        >
          <Typography
            variant="h6"
            fontWeight={700}
            style={{ color: 'var(--color-text)' }}
          >
            Book Tickets
          </Typography>
          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <TextField
              type="number"
              size="small"
              label="Tickets"
              value={tickets}
              onChange={(e) => setTickets(e.target.value)}
              disabled={!canBook || isBooking}
              slotProps={{
                htmlInput: {
                  min: 1,
                  max: Math.max(event.seats_available, 1),
                  step: 1,
                },
              }}
              sx={{
                width: { xs: '100%', sm: 160 },
                '& .MuiInputBase-input': { color: 'var(--color-text)' },
                '& .MuiInputLabel-root': { color: 'var(--color-muted)' },
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'var(--color-border)',
                },
              }}
            />
            <div className="flex flex-col gap-1 sm:text-right">
              <Typography
                variant="caption"
                style={{ color: 'var(--color-muted)' }}
              >
                Total price
              </Typography>
              <Typography
                variant="h6"
                fontWeight={700}
                style={{ color: 'var(--color-primary)' }}
              >
                ₹
                {(
                  Math.max(Number(tickets) || 0, 0) * Number(event.ticket_price)
                ).toFixed(2)}
              </Typography>
            </div>
            <Button
              type="submit"
              variant="contained"
              disabled={!canBook || isBooking}
              sx={{
                backgroundColor: 'var(--color-primary)',
                color: 'var(--color-white)',
                borderRadius: '12px',
                px: 3,
                py: 1,
                fontWeight: 700,
                '&:hover': { backgroundColor: 'var(--color-primary-dark)' },
                '&.Mui-disabled': {
                  backgroundColor: 'var(--color-border)',
                  color: 'var(--color-muted)',
                },
              }}
            >
              {isBooking
                ? 'Booking...'
                : isSoldOut
                  ? 'Sold Out'
                  : hasStarted
                    ? 'Event Started'
                    : isInactive
                      ? 'Unavailable'
                      : 'Book Tickets'}
            </Button>
          </div>
        </form>

        <Button
          component={Link}
          to="/events"
          startIcon={<ArrowLeft size={16} />}
          sx={{ mt: 4, color: 'var(--color-primary)' }}
        >
          Back to events
        </Button>
        </div>
      </div>
    </section>
  )
}

export default EventDetails
