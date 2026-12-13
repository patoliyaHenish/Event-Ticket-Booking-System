import { Typography } from '@mui/material'
import {
  CalendarDays,
  CheckCircle2,
  IndianRupee,
  Ticket,
  XCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'

import { useGetAllBookingsQuery } from '../api/bookingApi'
import { useGetEventsQuery } from '../api/eventApi'

function Dashboard() {
  const { data: eventsData, isLoading: eventsLoading } = useGetEventsQuery({
    page: 1,
    limit: 100,
  })
  const { data: bookingsData, isLoading: bookingsLoading } =
    useGetAllBookingsQuery()

  const events = eventsData?.events ?? []
  const bookings = bookingsData?.data?.bookings ?? []

  const totalEvents = eventsData?.pagination?.total ?? events.length
  const activeEvents = events.filter(
    (e) => !e.status || e.status === 'active',
  ).length
  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed')
  const cancelledBookings = bookings.filter((b) => b.status === 'cancelled')
  const totalTicketsSold = confirmedBookings.reduce(
    (sum, b) => sum + Number(b.tickets || 0),
    0,
  )
  const totalRevenue = confirmedBookings.reduce(
    (sum, b) => sum + Number(b.total_price || 0),
    0,
  )

  const kpis = [
    {
      label: 'Total Revenue',
      value: `₹${totalRevenue.toFixed(2)}`,
      icon: IndianRupee,
      color: 'var(--color-primary)',
    },
    {
      label: 'Tickets Sold',
      value: totalTicketsSold,
      icon: Ticket,
      color: 'var(--color-success)',
    },
    {
      label: 'Total Events',
      value: `${activeEvents} / ${totalEvents} active`,
      icon: CalendarDays,
      color: 'var(--color-primary)',
    },
    {
      label: 'Confirmed Bookings',
      value: confirmedBookings.length,
      icon: CheckCircle2,
      color: 'var(--color-success)',
    },
    {
      label: 'Cancelled Bookings',
      value: cancelledBookings.length,
      icon: XCircle,
      color: 'var(--color-error)',
    },
  ]

  const isLoading = eventsLoading || bookingsLoading

  return (
    <section className="space-y-6">
      <div>
        <Typography
          variant="h4"
          component="h1"
          fontWeight={800}
          style={{ color: 'var(--color-text)' }}
        >
          Admin Dashboard
        </Typography>
        <Typography variant="body2" style={{ color: 'var(--color-muted)' }}>
          Key performance indicators across events, bookings, and revenue.
        </Typography>
      </div>

      {isLoading ? (
        <Typography style={{ color: 'var(--color-muted)' }}>
          Loading dashboard metrics...
        </Typography>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {kpis.map(({ label, value, icon: Icon, color }) => (
              <div
                key={label}
                className="rounded-2xl border p-5"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-xs font-semibold"
                    style={{ color: 'var(--color-muted)' }}
                  >
                    {label}
                  </span>
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)`,
                      color,
                    }}
                  >
                    <Icon size={18} aria-hidden="true" />
                  </div>
                </div>
                <p
                  className="mt-3 text-2xl font-extrabold"
                  style={{ color: 'var(--color-text)' }}
                >
                  {value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div
              className="rounded-2xl border p-5"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div className="mb-4 flex items-center justify-between">
                <Typography
                  variant="h6"
                  fontWeight={700}
                  style={{ color: 'var(--color-text)' }}
                >
                  Recent Bookings
                </Typography>
                <Link
                  to="/admin/bookings"
                  className="text-xs font-bold hover:underline"
                  style={{ color: 'var(--color-primary)' }}
                >
                  View all
                </Link>
              </div>
              {bookings.length === 0 ? (
                <Typography
                  variant="body2"
                  style={{ color: 'var(--color-muted)' }}
                >
                  No bookings yet.
                </Typography>
              ) : (
                <div className="space-y-3">
                  {bookings.slice(0, 5).map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between rounded-xl border p-3"
                      style={{
                        backgroundColor: 'var(--color-background)',
                        borderColor: 'var(--color-border)',
                      }}
                    >
                      <div>
                        <p
                          className="text-sm font-bold"
                          style={{ color: 'var(--color-text)' }}
                        >
                          {b.event_name}
                        </p>
                        <p
                          className="text-xs"
                          style={{ color: 'var(--color-muted)' }}
                        >
                          {b.user_name} • {b.tickets} ticket(s)
                        </p>
                      </div>
                      <span
                        className="rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize"
                        style={{
                          color:
                            b.status === 'cancelled'
                              ? 'var(--color-error)'
                              : 'var(--color-success)',
                          backgroundColor:
                            b.status === 'cancelled'
                              ? 'color-mix(in srgb, var(--color-error) 12%, transparent)'
                              : 'color-mix(in srgb, var(--color-success) 12%, transparent)',
                        }}
                      >
                        {b.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div
              className="rounded-2xl border p-5"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div className="mb-4 flex items-center justify-between">
                <Typography
                  variant="h6"
                  fontWeight={700}
                  style={{ color: 'var(--color-text)' }}
                >
                  Upcoming Events
                </Typography>
                <Link
                  to="/admin/events"
                  className="text-xs font-bold hover:underline"
                  style={{ color: 'var(--color-primary)' }}
                >
                  Manage events
                </Link>
              </div>
              {events.length === 0 ? (
                <Typography
                  variant="body2"
                  style={{ color: 'var(--color-muted)' }}
                >
                  No events yet.
                </Typography>
              ) : (
                <div className="space-y-3">
                  {events.slice(0, 5).map((e) => (
                    <div
                      key={e.id}
                      className="flex items-center justify-between rounded-xl border p-3"
                      style={{
                        backgroundColor: 'var(--color-background)',
                        borderColor: 'var(--color-border)',
                      }}
                    >
                      <div>
                        <p
                          className="text-sm font-bold"
                          style={{ color: 'var(--color-text)' }}
                        >
                          {e.name}
                        </p>
                        <p
                          className="text-xs"
                          style={{ color: 'var(--color-muted)' }}
                        >
                          {e.event_code} • {e.seats_available} seats left
                        </p>
                      </div>
                      <span
                        className="text-sm font-bold"
                        style={{ color: 'var(--color-primary)' }}
                      >
                        ₹{Number(e.ticket_price).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  )
}

export default Dashboard
