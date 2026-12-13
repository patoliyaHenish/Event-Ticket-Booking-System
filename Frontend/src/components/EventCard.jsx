import { motion } from 'framer-motion'
import { Typography } from '@mui/material'
import { CalendarDays, MapPin, Ticket } from 'lucide-react'
import { Link } from 'react-router-dom'

import { getEventImageUrl } from '../utils/eventImage'

const formatDate = (value) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))

function EventCard({ event, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
      whileHover={{ y: -6 }}
      className="flex"
    >
      <Link
        to={`/events/${event.id}`}
        className="group flex w-full flex-col overflow-hidden rounded-2xl border transition-all duration-300 hover:shadow-xl"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="relative">
          {event.image_url ? (
            <div className="overflow-hidden">
              <img
                src={getEventImageUrl(event.image_url)}
                alt={event.name}
                className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          ) : (
            <div
              className="flex h-44 w-full items-center justify-center"
              style={{
                backgroundColor:
                  'color-mix(in srgb, var(--color-primary) 10%, var(--color-background))',
                color: 'var(--color-primary)',
              }}
            >
              <Ticket
                size={36}
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110"
              />
            </div>
          )}
          <span
            className="absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold capitalize backdrop-blur-md"
            style={{
              color:
                event.status === 'cancelled'
                  ? 'var(--color-error)'
                  : event.status === 'completed'
                    ? 'var(--color-muted)'
                    : 'var(--color-success)',
              backgroundColor:
                'color-mix(in srgb, var(--color-surface) 85%, transparent)',
              border: '1px solid var(--color-border)',
            }}
          >
            {event.status ?? 'active'}
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <span
              className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                color: 'var(--color-primary)',
                backgroundColor:
                  'color-mix(in srgb, var(--color-primary) 12%, transparent)',
              }}
            >
              {event.category}
            </span>
            <Typography
              variant="h6"
              fontWeight={700}
              className="mt-3"
              style={{ color: 'var(--color-text)' }}
            >
              {event.name}
            </Typography>
            <div
              className="mt-3 space-y-1.5 text-sm"
              style={{ color: 'var(--color-muted)' }}
            >
              <p className="flex items-center gap-2">
                <CalendarDays size={15} aria-hidden="true" />
                {formatDate(event.event_date)}
              </p>
              <p className="flex items-center gap-2">
                <MapPin size={15} aria-hidden="true" />
                {event.venue}
              </p>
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
              ₹{Number(event.ticket_price).toFixed(2)}
            </span>
            <span
              className="text-xs font-semibold"
              style={{ color: 'var(--color-muted)' }}
            >
              {event.seats_available} seats left
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

export default EventCard
