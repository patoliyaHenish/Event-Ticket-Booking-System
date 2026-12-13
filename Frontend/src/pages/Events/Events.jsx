import {
  Button,
  MenuItem,
  Pagination,
  TextField,
  Typography,
} from '@mui/material'
import { useState } from 'react'

import { useGetEventsQuery } from '../../api/eventApi'
import EventCard from '../../components/EventCard'
import { useSettings } from '../../context/settings'

const eventCategories = [
  'Music',
  'Technology',
  'Sports',
  'Arts',
  'Business',
  'Education',
  'Food',
  'Entertainment',
  'Other',
]

const textFieldSx = {
  '& .MuiOutlinedInput-root': {
    color: 'var(--color-text)',
    '& fieldset': { borderColor: 'var(--color-border)' },
    '&:hover fieldset': { borderColor: 'var(--color-primary)' },
    '&.Mui-focused fieldset': { borderColor: 'var(--color-primary)' },
  },
  '& .MuiInputLabel-root': { color: 'var(--color-muted)' },
  '& .MuiSvgIcon-root': { color: 'var(--color-muted)' },
}

const menuPaperSx = {
  backgroundColor: 'var(--color-background)',
  color: 'var(--color-text)',
  border: '1px solid var(--color-border)',
  borderRadius: '12px',
  mt: 0.5,
  '& .MuiMenuItem-root:hover': {
    backgroundColor: 'color-mix(in srgb, var(--color-primary) 14%, transparent)',
  },
  '& .MuiMenuItem-root.Mui-selected': {
    backgroundColor: 'color-mix(in srgb, var(--color-primary) 22%, transparent)',
  },
}

function Events() {
  const { theme } = useSettings()
  const [filtersOpen, setFiltersOpen] = useState(false)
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
    <section className="-mt-4 sm:-mt-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Typography
            component="h1"
            sx={{
              color: 'var(--color-text)',
              fontFamily: "'Plus Jakarta Sans', 'Poppins', 'Inter', system-ui, sans-serif",
              fontWeight: 700,
              fontSize: { xs: '1.85rem', sm: '2.25rem' },
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
            }}
          >
            Explore{' '}
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  'linear-gradient(90deg, var(--color-primary), #ec4899)',
              }}
            >
              Events
            </span>
          </Typography>
          <Typography
            className="mt-1.5"
            style={{ color: 'var(--color-muted)' }}
          >
            Discover concerts, workshops, and experiences near you.
          </Typography>
        </div>
        {data?.pagination && (
          <span
            className="rounded-full border px-4 py-1.5 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-muted)',
            }}
          >
            {data.pagination.total} events available
          </span>
        )}
      </div>

      <div
        className="mb-8 rounded-2xl border p-5"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            variant={filtersOpen ? 'contained' : 'outlined'}
            onClick={() => setFiltersOpen((prev) => !prev)}
            sx={
              filtersOpen
                ? {
                    backgroundColor: 'var(--color-primary)',
                    color: 'var(--color-white)',
                    '&:hover': { backgroundColor: 'var(--color-primary-dark)' },
                  }
                : {
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text)',
                  }
            }
          >
            {filtersOpen ? 'Hide filters' : 'Show filters'}
          </Button>
        </div>

        {filtersOpen && (
          <div className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <TextField
                size="small"
                label="Event code"
                value={filters.eventCode ?? ''}
                onChange={(event) => updateFilter('eventCode', event.target.value)}
                sx={textFieldSx}
              />
              <TextField
                size="small"
                label="Event name"
                value={filters.name}
                onChange={(event) => updateFilter('name', event.target.value)}
                sx={textFieldSx}
              />
              <TextField
                size="small"
                label="Venue"
                value={filters.venue}
                onChange={(event) => updateFilter('venue', event.target.value)}
                sx={textFieldSx}
              />
              <TextField
                size="small"
                label="Date and time"
                type="datetime-local"
                value={filters.dateTime ?? ''}
                onChange={(event) => updateFilter('dateTime', event.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
                sx={{
                  ...textFieldSx,
                  '& input[type="datetime-local"]': {
                    colorScheme: theme === 'dark' ? 'dark' : 'light',
                  },
                }}
              />
              <TextField
                select
                size="small"
                label="Category"
                value={filters.category}
                onChange={(event) => updateFilter('category', event.target.value)}
                sx={textFieldSx}
                slotProps={{
                  select: { MenuProps: { slotProps: { paper: { sx: menuPaperSx } } } },
                }}
              >
                <MenuItem value="">All</MenuItem>
                {eventCategories.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                size="small"
                label="Status"
                value={filters.status ?? ''}
                onChange={(event) => updateFilter('status', event.target.value)}
                sx={textFieldSx}
                slotProps={{
                  select: { MenuProps: { slotProps: { paper: { sx: menuPaperSx } } } },
                }}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="cancelled">Cancelled</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
              </TextField>
              <TextField
                size="small"
                label="Minimum ticket price"
                type="number"
                value={filters.minPrice}
                onChange={(event) => updateFilter('minPrice', event.target.value)}
                sx={textFieldSx}
              />
              <TextField
                size="small"
                label="Maximum ticket price"
                type="number"
                value={filters.maxPrice}
                onChange={(event) => updateFilter('maxPrice', event.target.value)}
                sx={textFieldSx}
              />
              <TextField
                size="small"
                label="Available seats"
                type="number"
                value={filters.seatsAvailable ?? ''}
                onChange={(event) => updateFilter('seatsAvailable', event.target.value)}
                sx={textFieldSx}
              />
            </div>

            <div className="flex justify-end">
              <Button
                variant="text"
                onClick={() =>
                  setFilters({
                    page: 1,
                    limit: 9,
                    eventCode: '',
                    name: '',
                    venue: '',
                    dateTime: '',
                    category: '',
                    status: '',
                    minPrice: '',
                    maxPrice: '',
                    seatsAvailable: '',
                  })
                }
                sx={{ color: 'var(--color-primary)' }}
              >
                Clear filters
              </Button>
            </div>
          </div>
        )}
      </div>

      {isLoading ? (
        <Typography style={{ color: 'var(--color-muted)' }}>
          Loading events...
        </Typography>
      ) : data?.events?.length ? (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.events.map((event, index) => (
              <EventCard key={event.id} event={event} index={index} />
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
