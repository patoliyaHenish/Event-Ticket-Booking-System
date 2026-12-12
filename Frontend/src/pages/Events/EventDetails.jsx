import { Button, TextField, Typography } from '@mui/material'
import { CalendarDays, MapPin, Ticket } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'

import { useProfileQuery } from '../../api/authApi'
import { useBookTicketsMutation } from '../../api/bookingApi'
import { useGetEventQuery } from '../../api/eventApi'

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
        className="w-full max-w-3xl rounded-3xl border p-8 sm:p-10"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <Typography
          variant="h3"
          component="h1"
          fontWeight={700}
          style={{ color: 'var(--color-text)' }}
        >
          {event.name}
        </Typography>
        <Typography
          className="mt-3"
          style={{ color: 'var(--color-muted)' }}
        >
          {event.category}
        </Typography>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <p
            className="flex items-center gap-3"
            style={{ color: 'var(--color-text)' }}
          >
            <CalendarDays aria-hidden="true" />
            {formatDate(event.event_date)}
          </p>
          <p
            className="flex items-center gap-3"
            style={{ color: 'var(--color-text)' }}
          >
            <MapPin aria-hidden="true" />
            {event.venue}
          </p>
          <p
            className="flex items-center gap-3"
            style={{ color: 'var(--color-text)' }}
          >
            <Ticket aria-hidden="true" />
            {event.seats_available} seats available
          </p>
          <p
            className="font-bold"
            style={{ color: 'var(--color-primary)' }}
          >
            ₹{Number(event.ticket_price).toFixed(2)}
          </p>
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
                '&:hover': { backgroundColor: 'var(--color-primary-dark)' },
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

        <Button component={Link} to="/events" sx={{ mt: 4 }}>
          Back to events
        </Button>
      </div>
    </section>
  )
}

export default EventDetails
