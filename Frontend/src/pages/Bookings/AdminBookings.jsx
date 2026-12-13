import {
  Button,
  MenuItem,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import { useMemo, useState } from 'react'

import { useGetAllBookingsQuery } from '../../api/bookingApi'
import { useSettings } from '../../context/settings'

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

const pageSizeOptions = [5, 10, 20, 50]

const emptyFilters = {
  userName: '',
  userEmail: '',
  eventCode: '',
  eventName: '',
  status: '',
  bookedAt: '',
  cancelledAt: '',
}

const formatDate = (value) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))

function AdminBookings() {
  const { theme } = useSettings()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [filters, setFilters] = useState(emptyFilters)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const { data, isLoading, isError } = useGetAllBookingsQuery(filters)

  const bookings = data?.data?.bookings ?? []

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (
        filters.userName &&
        !b.user_name?.toLowerCase().includes(filters.userName.toLowerCase())
      ) {
        return false
      }
      if (
        filters.userEmail &&
        !b.user_email?.toLowerCase().includes(filters.userEmail.toLowerCase())
      ) {
        return false
      }
      if (
        filters.eventCode &&
        !b.event_code?.toLowerCase().includes(filters.eventCode.toLowerCase())
      ) {
        return false
      }
      if (
        filters.eventName &&
        !b.event_name?.toLowerCase().includes(filters.eventName.toLowerCase())
      ) {
        return false
      }
      if (filters.status && b.status !== filters.status) {
        return false
      }
      if (
        filters.bookedAt &&
        (!b.booked_at ||
          new Date(b.booked_at).toISOString().slice(0, 10) !== filters.bookedAt)
      ) {
        return false
      }
      if (
        filters.cancelledAt &&
        (b.status !== 'cancelled' ||
          !b.status_updated_at ||
          new Date(b.status_updated_at).toISOString().slice(0, 10) !==
            filters.cancelledAt)
      ) {
        return false
      }
      return true
    })
  }, [bookings, filters])

  const updateFilter = (key, value) => {
    setPage(1)
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  const totalPages = Math.max(Math.ceil(filteredBookings.length / limit), 1)
  const safePage = Math.min(page, totalPages)
  const paginatedBookings = filteredBookings.slice(
    (safePage - 1) * limit,
    safePage * limit,
  )

  return (
    <section>
      <div
        className="overflow-hidden rounded-3xl border"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div
          className="border-b p-5"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <Typography
            variant="h5"
            component="h1"
            fontWeight={700}
            style={{ color: 'var(--color-text)' }}
          >
            Bookings Management
          </Typography>
          <Typography
            variant="body2"
            style={{ color: 'var(--color-muted)' }}
          >
            {filteredBookings.length} of {bookings.length} booking(s) shown
          </Typography>
        </div>

        <div
          className="border-b p-5"
          style={{ borderColor: 'var(--color-border)' }}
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
                      '&:hover': {
                        backgroundColor: 'var(--color-primary-dark)',
                      },
                    }
                  : {
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text)',
                    }
              }
            >
              {filtersOpen ? 'Hide filters' : 'Show filters'}
            </Button>
            {filtersOpen && (
              <Button
                variant="text"
                onClick={() => {
                  setPage(1)
                  setFilters(emptyFilters)
                }}
                sx={{ color: 'var(--color-primary)' }}
              >
                Clear filters
              </Button>
            )}
          </div>

          {filtersOpen && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <TextField
                size="small"
                label="User name"
                value={filters.userName}
                onChange={(e) => updateFilter('userName', e.target.value)}
                sx={textFieldSx}
              />
              <TextField
                size="small"
                label="User email"
                value={filters.userEmail}
                onChange={(e) => updateFilter('userEmail', e.target.value)}
                sx={textFieldSx}
              />
              <TextField
                size="small"
                label="Event code"
                value={filters.eventCode}
                onChange={(e) => updateFilter('eventCode', e.target.value)}
                sx={textFieldSx}
              />
              <TextField
                size="small"
                label="Event name"
                value={filters.eventName}
                onChange={(e) => updateFilter('eventName', e.target.value)}
                sx={textFieldSx}
              />
              <TextField
                select
                size="small"
                label="Status"
                value={filters.status}
                onChange={(e) => updateFilter('status', e.target.value)}
                sx={textFieldSx}
                slotProps={{
                  select: {
                    MenuProps: { slotProps: { paper: { sx: menuPaperSx } } },
                  },
                }}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="confirmed">Confirmed</MenuItem>
                <MenuItem value="cancelled">Cancelled</MenuItem>
              </TextField>
              <TextField
                size="small"
                label="Booked at"
                type="date"
                value={filters.bookedAt}
                onChange={(e) => updateFilter('bookedAt', e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
                sx={{
                  ...textFieldSx,
                  '& input[type="date"]': {
                    colorScheme: theme === 'dark' ? 'dark' : 'light',
                  },
                }}
              />
              <TextField
                size="small"
                label="Cancelled at"
                type="date"
                value={filters.cancelledAt}
                onChange={(e) => updateFilter('cancelledAt', e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
                sx={{
                  ...textFieldSx,
                  '& input[type="date"]': {
                    colorScheme: theme === 'dark' ? 'dark' : 'light',
                  },
                }}
              />
            </div>
          )}
        </div>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow
                sx={{
                  backgroundColor:
                    'color-mix(in srgb, var(--color-primary) 5%, var(--color-surface))',
                }}
              >
                {[
                  'ID',
                  'User',
                  'Event',
                  'Tickets',
                  'Total Price',
                  'Status',
                  'Booked At',
                  'Cancelled At',
                ].map((label) => (
                  <TableCell
                    key={label}
                    sx={{ color: 'var(--color-text)', fontWeight: 700 }}
                  >
                    {label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} sx={{ color: 'var(--color-muted)' }}>
                    Loading bookings...
                  </TableCell>
                </TableRow>
              ) : isError ? (
                <TableRow>
                  <TableCell colSpan={8} sx={{ color: 'var(--color-error)' }}>
                    Failed to load bookings.
                  </TableCell>
                </TableRow>
              ) : paginatedBookings.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    align="center"
                    sx={{ py: 6, color: 'var(--color-muted)' }}
                  >
                    No bookings found.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedBookings.map((booking) => {
                  const isCancelled = booking.status === 'cancelled'
                  return (
                    <TableRow
                      key={booking.id}
                      sx={{
                        '&:hover': {
                          backgroundColor:
                            'color-mix(in srgb, var(--color-primary) 5%, transparent)',
                        },
                      }}
                    >
                      <TableCell sx={{ color: 'var(--color-text)' }}>
                        #{booking.id}
                      </TableCell>
                      <TableCell>
                        <Typography
                          fontWeight={600}
                          variant="body2"
                          style={{ color: 'var(--color-text)' }}
                        >
                          {booking.user_name}
                        </Typography>
                        <Typography
                          variant="caption"
                          style={{ color: 'var(--color-muted)' }}
                        >
                          {booking.user_email}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          fontWeight={600}
                          variant="body2"
                          style={{ color: 'var(--color-primary)' }}
                        >
                          {booking.event_code}
                        </Typography>
                        <Typography
                          variant="caption"
                          style={{ color: 'var(--color-text)' }}
                        >
                          {booking.event_name}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ color: 'var(--color-text)' }}>
                        {booking.tickets}
                      </TableCell>
                      <TableCell sx={{ color: 'var(--color-text)' }}>
                        ₹{Number(booking.total_price).toFixed(2)}
                      </TableCell>
                      <TableCell>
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
                      </TableCell>
                      <TableCell sx={{ color: 'var(--color-muted)' }}>
                        {formatDate(booking.booked_at)}
                      </TableCell>
                      <TableCell
                        sx={{
                          color: isCancelled
                            ? 'var(--color-error)'
                            : 'var(--color-muted)',
                        }}
                      >
                        {isCancelled && booking.status_updated_at
                          ? formatDate(booking.status_updated_at)
                          : '—'}
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <div
          className="flex flex-col items-center justify-between gap-3 border-t p-4 sm:flex-row"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <TextField
            select
            size="small"
            label="Rows per page"
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value))
              setPage(1)
            }}
            sx={{ ...textFieldSx, minWidth: 150 }}
            slotProps={{
              select: {
                MenuProps: { slotProps: { paper: { sx: menuPaperSx } } },
              },
            }}
          >
            {pageSizeOptions.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>
          <Pagination
            count={totalPages}
            page={safePage}
            onChange={(_event, nextPage) => setPage(nextPage)}
            sx={{
              '& .MuiPaginationItem-root': { color: 'var(--color-text)' },
              '& .MuiPaginationItem-root.Mui-selected': {
                backgroundColor: 'var(--color-primary)',
                color: 'var(--color-white)',
              },
            }}
          />
        </div>
      </div>
    </section>
  )
}

export default AdminBookings
