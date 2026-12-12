import { Button, Typography } from '@mui/material'
import { CalendarDays, MapPin, Ticket } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'

import { useGetEventQuery } from '../../api/eventApi'

const formatDate = (value) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(value))

function EventDetails() {
  const { id } = useParams()
  const { data, isLoading, isError } = useGetEventQuery(id)
  const event = data?.event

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

        <Button component={Link} to="/events" sx={{ mt: 8 }}>
          Back to events
        </Button>
      </div>
    </section>
  )
}

export default EventDetails
