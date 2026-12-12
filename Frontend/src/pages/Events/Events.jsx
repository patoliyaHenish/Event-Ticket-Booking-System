import {
  Button,
  Card,
  CardContent,
  Chip,
  Pagination,
  TextField,
  Typography,
} from '@mui/material'
import { CalendarDays, MapPin, Search } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { useGetEventsQuery } from '../../api/eventApi'

const formatDate = (value) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))

function Events() {
  const [filters, setFilters] = useState({
    search: '',
    name: '',
    venue: '',
    category: '',
    date: '',
    minPrice: '',
    maxPrice: '',
    page: 1,
    limit: 6,
  })
  const { data, isLoading } = useGetEventsQuery(filters)

  const updateFilter = (name, value) =>
    setFilters((current) => ({
      ...current,
      [name]: value,
      ...(name !== 'page' ? { page: 1 } : {}),
    }))

  return (
    <section>
      <div className="mb-8">
        <Typography
          variant="h3"
          component="h1"
          fontWeight={700}
          style={{ color: 'var(--color-text)' }}
        >
          Upcoming events
        </Typography>
        <Typography
          className="mt-2"
          style={{ color: 'var(--color-muted)' }}
        >
          Discover concerts, workshops, and experiences near you.
        </Typography>
      </div>

      <div
        className="mb-8 grid gap-4 rounded-2xl border p-4 sm:grid-cols-2 lg:grid-cols-3"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <TextField
          fullWidth
          label="Search events"
          value={filters.search}
          onChange={(event) =>
            updateFilter('search', event.target.value)
          }
          slotProps={{
            input: {
              startAdornment: (
                <Search
                  aria-hidden="true"
                  size={18}
                  className="mr-2"
                />
              ),
            },
          }}
        />
        <TextField
          fullWidth
          label="Category"
          value={filters.category}
          onChange={(event) =>
            updateFilter('category', event.target.value)
          }
        />
        <TextField
          fullWidth
          label="Event name"
          value={filters.name}
          onChange={(event) =>
            updateFilter('name', event.target.value)
          }
        />
        <TextField
          fullWidth
          label="Venue"
          value={filters.venue}
          onChange={(event) =>
            updateFilter('venue', event.target.value)
          }
        />
        <TextField
          fullWidth
          label="Date"
          type="date"
          value={filters.date}
          onChange={(event) =>
            updateFilter('date', event.target.value)
          }
          slotProps={{ inputLabel: { shrink: true } }}
        />
        <TextField
          fullWidth
          label="Minimum price"
          type="number"
          value={filters.minPrice}
          onChange={(event) =>
            updateFilter('minPrice', event.target.value)
          }
        />
        <TextField
          fullWidth
          label="Maximum price"
          type="number"
          value={filters.maxPrice}
          onChange={(event) =>
            updateFilter('maxPrice', event.target.value)
          }
        />
      </div>

      {isLoading ? (
        <Typography style={{ color: 'var(--color-muted)' }}>
          Loading events...
        </Typography>
      ) : data?.events?.length ? (
        <>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {data.events.map((event) => (
              <Card
                key={event.id}
                sx={{
                  backgroundColor: 'var(--color-surface)',
                  color: 'var(--color-text)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '16px',
                  boxShadow: 'none',
                }}
              >
                <CardContent className="p-6">
                  <Chip
                    label={event.category}
                    size="small"
                    sx={{
                      backgroundColor:
                        'color-mix(in srgb, var(--color-primary) 12%, transparent)',
                      color: 'var(--color-primary)',
                    }}
                  />
                  <Typography
                    variant="h5"
                    fontWeight={700}
                    className="mt-4"
                  >
                    {event.name}
                  </Typography>
                  <div
                    className="mt-4 space-y-2 text-sm"
                    style={{ color: 'var(--color-muted)' }}
                  >
                    <p className="flex items-center gap-2">
                      <CalendarDays aria-hidden="true" size={18} />
                      {formatDate(event.event_date)}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin aria-hidden="true" size={18} />
                      {event.venue}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between">
                    <Typography fontWeight={700}>
                      ₹{Number(event.ticket_price).toFixed(2)}
                    </Typography>
                    <Button
                      component={Link}
                      to={`/events/${event.id}`}
                      variant="contained"
                    >
                      View event
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {data.pagination.totalPages > 1 && (
            <div className="mt-8 flex justify-center">
              <Pagination
                count={data.pagination.totalPages}
                page={filters.page}
                onChange={(_event, page) =>
                  updateFilter('page', page)
                }
              />
            </div>
          )}
        </>
      ) : (
        <Typography style={{ color: 'var(--color-muted)' }}>
          No upcoming events found.
        </Typography>
      )}
    </section>
  )
}

export default Events
