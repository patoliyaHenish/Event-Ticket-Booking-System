import {
  Box,
  Button,
  IconButton,
  MenuItem,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import {
  Armchair,
  Edit,
  Eye,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useSearchParams } from 'react-router-dom'

import {
  useAddEventSeatsMutation,
  useDeleteEventMutation,
  useGetEventsQuery,
} from '../../api/eventApi'
import DialogBox from '../../components/DialogBox'
import { useSettings } from '../../context/settings'
import { getEventImageUrl } from '../../utils/eventImage'
import EventFormDialog from './EventFormDialog'
import ViewEventDialog from './ViewEventDialog'

const formatDate = (value) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))

const pageSizeOptions = [5, 10, 20, 50]
const filterKeys = [
  'eventCode',
  'name',
  'venue',
  'dateTime',
  'category',
  'status',
  'minPrice',
  'maxPrice',
  'seatsAvailable',
]
const emptyFilters = {
  eventCode: '',
  name: '',
  venue: '',
  dateTime: '',
  category: '',
  status: '',
  minPrice: '',
  maxPrice: '',
  seatsAvailable: '',
}

const queryFromParams = (params) => {
  const page = Number(params.get('page'))
  const limit = Number(params.get('limit'))
  const query = {
    page: Number.isInteger(page) && page > 0 ? page : 1,
    limit:
      Number.isInteger(limit) && limit > 0 ? limit : 10,
    search: params.get('search') ?? '',
  }

  filterKeys.forEach((key) => {
    query[key] = params.get(key) ?? ''
  })

  return query
}

const filtersFromQuery = (query) =>
  Object.fromEntries(filterKeys.map((key) => [key, query[key] ?? '']))

const paramsFromQuery = (query) => {
  const params = new URLSearchParams({
    page: String(query.page),
    limit: String(query.limit),
  })

  if (query.search) params.set('search', query.search)
  filterKeys.forEach((key) => {
    if (query[key]) params.set(key, query[key])
  })

  return params
}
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

const primaryButtonSx = {
  backgroundColor: 'var(--color-primary)',
  color: 'var(--color-white)',
  '&:hover': {
    backgroundColor: 'var(--color-primary-dark)',
  },
}

const createButtonSx = {
  ...primaryButtonSx,
}

const compactCreateButtonSx = {
  ...createButtonSx,
  minWidth: { xs: 40, sm: 160 },
  width: { xs: 40, sm: 160 },
  height: 40,
  px: { xs: 1, sm: 1.5 },
  whiteSpace: 'nowrap',
  '& .MuiButton-startIcon': {
    margin: 0,
  },
  '@media (min-width: 600px)': {
    maxWidth: 160,
    '& .MuiButton-startIcon': {
      marginRight: 0.2,
    },
  },
}

const textFieldSx = {
  '& .MuiOutlinedInput-root': {
    color: 'var(--color-text)',
    '& fieldset': {
      borderColor: 'var(--color-border)',
    },
    '&:hover fieldset': {
      borderColor: 'var(--color-primary)',
    },
    '&.Mui-focused fieldset': {
      borderColor: 'var(--color-primary)',
    },
  },
  '& .MuiInputLabel-root': {
    color: 'var(--color-muted)',
  },
  '& .MuiSvgIcon-root': {
    color: 'var(--color-muted)',
  },
}

function AdminEvents() {
  const { theme } = useSettings()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialQuery = queryFromParams(searchParams)
  const [draftFilters, setDraftFilters] = useState(
    filtersFromQuery(initialQuery),
  )
  const [filtersOpen, setFiltersOpen] = useState(false)
  const appliedQuery = queryFromParams(searchParams)
  const { data, isLoading } = useGetEventsQuery(appliedQuery)
  const [deleteEvent] = useDeleteEventMutation()
  const [addSeats] = useAddEventSeatsMutation()
  const [formEvent, setFormEvent] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [viewTarget, setViewTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [seatTarget, setSeatTarget] = useState(null)
  const [seatCount, setSeatCount] = useState('')
  const events = data?.events ?? []
  const pagination = data?.pagination
  const searchParamsString = searchParams.toString()

  useEffect(() => {
    const query = queryFromParams(
      new URLSearchParams(searchParamsString),
    )
    const canonicalParams = paramsFromQuery(query).toString()

    if (searchParamsString !== canonicalParams) {
      setSearchParams(canonicalParams, { replace: true })
    }
  }, [searchParamsString, setSearchParams])

  const updateFilter = (name, value) => {
    setDraftFilters((current) => ({ ...current, [name]: value }))
  }

  const applyQuery = (query) => {
    setSearchParams(paramsFromQuery(query), { replace: true })
  }

  const handleSearch = () => {
    applyQuery({
      page: 1,
      limit: appliedQuery.limit,
      search: appliedQuery.search,
      ...draftFilters,
    })
  }

  const handleClearFilters = () => {
    setDraftFilters(emptyFilters)
    applyQuery({
      page: 1,
      limit: appliedQuery.limit,
      search: '',
      ...emptyFilters,
    })
  }

  const handlePageChange = (nextPage) => {
    applyQuery({ ...appliedQuery, page: nextPage })
  }

  const handleLimitChange = (nextLimit) => {
    applyQuery({
      ...appliedQuery,
      page: 1,
      limit: nextLimit,
    })
  }

  const openCreate = () => {
    setFormEvent(null)
    setFormOpen(true)
  }

  const openEdit = (event) => {
    setFormEvent(event)
    setFormOpen(true)
  }

  const handleDelete = async () => {
    try {
      await deleteEvent(deleteTarget.id).unwrap()
      toast.success('Event deleted successfully.')
      setDeleteTarget(null)
    } catch (error) {
      toast.error(error.data?.message || 'Unable to delete event.')
    }
  }

  const handleAddSeats = async () => {
    const seats = Number(seatCount)
    if (!Number.isInteger(seats) || seats <= 0) {
      toast.error('Seats must be a positive integer.')
      return
    }

    try {
      await addSeats({ id: seatTarget.id, seats }).unwrap()
      toast.success('Seats added successfully.')
      setSeatTarget(null)
      setSeatCount('')
    } catch (error) {
      toast.error(error.data?.message || 'Unable to add seats.')
    }
  }

  return (
    <section className="space-y-6">
      <div
        className="overflow-hidden rounded-3xl border shadow-sm"
        style={{
          borderColor: 'var(--color-border)',
          backgroundColor: 'var(--color-surface)',
        }}
      >
        <div
          className="flex items-center justify-between gap-3 border-b p-5"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <div>
            <Typography
              variant="h5"
              fontWeight={800}
              style={{ color: 'var(--color-text)' }}
            >
              Event Management
            </Typography>
            <Typography
              variant="body2"
              style={{ color: 'var(--color-muted)' }}
            >
              {events.length} of {pagination?.total ?? 0} events shown
            </Typography>
          </div>
          <div className="flex shrink-0 items-center">
            <Button
              variant="contained"
              startIcon={<Plus size={18} />}
              onClick={openCreate}
              sx={compactCreateButtonSx}
            >
              <span className="hidden sm:inline">Create event</span>
            </Button>
          </div>
        </div>
        <div className="border-b p-5" style={{ borderColor: 'var(--color-border)' }}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button
              variant={filtersOpen ? 'contained' : 'outlined'}
              onClick={() => setFiltersOpen((current) => !current)}
              sx={
                filtersOpen
                  ? primaryButtonSx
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
                onClick={handleClearFilters}
                sx={{ color: 'var(--color-primary)' }}
              >
                Clear filters
              </Button>
            )}
          </div>
          {filtersOpen && (
            <div className="mt-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <TextField
                  size="small"
                  label="Event code"
                  value={draftFilters.eventCode}
                  onChange={(event) =>
                    updateFilter('eventCode', event.target.value)
                  }
                  sx={textFieldSx}
                />
                <TextField
                  size="small"
                  label="Event name"
                  value={draftFilters.name}
                  onChange={(event) =>
                    updateFilter('name', event.target.value)
                  }
                  sx={textFieldSx}
                />
                <TextField
                  size="small"
                  label="Venue"
                  value={draftFilters.venue}
                  onChange={(event) =>
                    updateFilter('venue', event.target.value)
                  }
                  sx={textFieldSx}
                />
                <TextField
                  size="small"
                  label="Date and time"
                  type="datetime-local"
                  value={draftFilters.dateTime}
                  onChange={(event) =>
                    updateFilter('dateTime', event.target.value)
                  }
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
                  value={draftFilters.category}
                  onChange={(event) =>
                    updateFilter('category', event.target.value)
                  }
                  sx={textFieldSx}
                  slotProps={{
                    select: {
                      MenuProps: {
                        slotProps: {
                          paper: {
                            sx: {
                              backgroundColor: 'var(--color-background)',
                              color: 'var(--color-text)',
                              border: '1px solid var(--color-border)',
                              borderRadius: '12px',
                              mt: 0.5,
                              '& .MuiMenuItem-root:hover': {
                                backgroundColor:
                                  'color-mix(in srgb, var(--color-primary) 14%, transparent)',
                              },
                              '& .MuiMenuItem-root.Mui-selected': {
                                backgroundColor:
                                  'color-mix(in srgb, var(--color-primary) 22%, transparent)',
                              },
                            },
                          },
                        },
                      },
                    },
                  }}
                >
                  {eventCategories.map((category) => (
                    <MenuItem key={category} value={category}>
                      {category}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  select
                  size="small"
                  label="Status"
                  value={draftFilters.status}
                  onChange={(event) =>
                    updateFilter('status', event.target.value)
                  }
                  sx={textFieldSx}
                  slotProps={{
                    select: {
                      MenuProps: {
                        slotProps: {
                          paper: {
                            sx: {
                              backgroundColor: 'var(--color-background)',
                              color: 'var(--color-text)',
                              border: '1px solid var(--color-border)',
                              borderRadius: '12px',
                              mt: 0.5,
                              '& .MuiMenuItem-root:hover': {
                                backgroundColor:
                                  'color-mix(in srgb, var(--color-primary) 14%, transparent)',
                              },
                              '& .MuiMenuItem-root.Mui-selected': {
                                backgroundColor:
                                  'color-mix(in srgb, var(--color-primary) 22%, transparent)',
                              },
                            },
                          },
                        },
                      },
                    },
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
                  value={draftFilters.minPrice}
                  onChange={(event) =>
                    updateFilter('minPrice', event.target.value)
                  }
                  sx={textFieldSx}
                />
                <TextField
                  size="small"
                  label="Maximum ticket price"
                  type="number"
                  value={draftFilters.maxPrice}
                  onChange={(event) =>
                    updateFilter('maxPrice', event.target.value)
                  }
                  sx={textFieldSx}
                />
                <TextField
                  size="small"
                  label="Available seats"
                  type="number"
                  value={draftFilters.seatsAvailable}
                  onChange={(event) =>
                    updateFilter('seatsAvailable', event.target.value)
                  }
                  sx={textFieldSx}
                />
              </div>
              <div className="mt-4 flex justify-end gap-3">
                <Button
                  variant="outlined"
                  startIcon={<Search size={18} />}
                  onClick={handleSearch}
                >
                  Search
                </Button>
                <Button variant="text" onClick={handleClearFilters}>
                  Clear filters
                </Button>
              </div>
            </div>
          )}
        </div>
        <Box sx={{ overflowX: 'auto' }}>
          <Table
            sx={{
              minWidth: 1050,
              color: 'var(--color-text)',
            }}
          >
          <TableHead>
            <TableRow
              sx={{
                backgroundColor:
                  'color-mix(in srgb, var(--color-primary) 5%, var(--color-surface))',
              }}
            >
              {[
                'Image',
                'Code',
                'Name',
                'Venue',
                'Category',
                'Date',
                'Price',
                'Seats',
                'Booked',
                'Status',
                'Actions',
              ].map((label) => (
                <TableCell
                  key={label}
                  sx={{
                    color: 'var(--color-text)',
                    fontWeight: 700,
                  }}
                >
                  {label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={11}
                  sx={{ color: 'var(--color-muted)' }}
                >
                  Loading events...
                </TableCell>
              </TableRow>
            ) : events.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={11}
                  align="center"
                  sx={{ py: 8, color: 'var(--color-text)' }}
                >
                  <Typography fontWeight={700}>No events found</Typography>
                  <Typography
                    variant="body2"
                    style={{ color: 'var(--color-muted)' }}
                  >
                    Try a different search or create a new event.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              events.map((event) => (
                <TableRow
                  key={event.id}
                  sx={{
                    '&:hover': {
                      backgroundColor:
                        'color-mix(in srgb, var(--color-primary) 5%, transparent)',
                    },
                  }}
                >
                  <TableCell>
                    {event.image_url ? (
                      <img
                        src={getEventImageUrl(event.image_url)}
                        alt={event.name}
                        className="h-10 w-14 rounded-lg object-cover"
                      />
                    ) : (
                      <div
                        className="flex h-10 w-14 items-center justify-center rounded-lg text-xs"
                        style={{
                          backgroundColor:
                            'color-mix(in srgb, var(--color-primary) 8%, transparent)',
                          color: 'var(--color-muted)',
                        }}
                      >
                        —
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography
                      fontWeight={700}
                      style={{ color: 'var(--color-primary)' }}
                    >
                      {event.event_code}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography
                      fontWeight={650}
                      style={{ color: 'var(--color-text)' }}
                    >
                      {event.name}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ color: 'var(--color-text)' }}>
                    {event.venue}
                  </TableCell>
                  <TableCell>
                    <span
                      className="rounded-full px-3 py-1 text-xs font-semibold"
                      style={{
                        color: 'var(--color-primary)',
                        backgroundColor:
                          'color-mix(in srgb, var(--color-primary) 11%, transparent)',
                      }}
                    >
                      {event.category}
                    </span>
                  </TableCell>
                  <TableCell sx={{ color: 'var(--color-text)' }}>
                    {formatDate(event.event_date)}
                  </TableCell>
                  <TableCell sx={{ color: 'var(--color-text)' }}>
                    ₹{Number(event.ticket_price).toFixed(2)}
                  </TableCell>
                  <TableCell sx={{ color: 'var(--color-text)' }}>
                    <span className="font-semibold">
                      {event.seats_available}
                    </span>
                  </TableCell>
                  <TableCell sx={{ color: 'var(--color-text)' }}>
                    {event.booked_seats ?? 0}
                  </TableCell>
                  <TableCell>
                    <span
                      className="rounded-full px-3 py-1 text-xs font-semibold capitalize"
                      style={{
                        color:
                          event.status === 'cancelled'
                            ? 'var(--color-error)'
                            : event.status === 'completed'
                              ? 'var(--color-muted)'
                              : 'var(--color-success)',
                        backgroundColor:
                          event.status === 'cancelled'
                            ? 'color-mix(in srgb, var(--color-error) 12%, transparent)'
                            : event.status === 'completed'
                              ? 'color-mix(in srgb, var(--color-muted) 12%, transparent)'
                              : 'color-mix(in srgb, var(--color-success) 12%, transparent)',
                      }}
                    >
                      {event.status ?? 'active'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Tooltip title="View event">
                        <IconButton
                          onClick={() => setViewTarget(event)}
                          sx={{ color: 'var(--color-primary-light)' }}
                        >
                          <Eye size={18} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit event">
                        <IconButton
                          onClick={() => openEdit(event)}
                          sx={{ color: 'var(--color-accent)' }}
                        >
                          <Edit size={18} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Add seats">
                        <IconButton
                          onClick={() => setSeatTarget(event)}
                          sx={{ color: 'var(--color-primary)' }}
                        >
                          <Armchair size={18} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete event">
                        <IconButton
                          onClick={() => setDeleteTarget(event)}
                          sx={{ color: 'var(--color-error)' }}
                        >
                          <Trash2 size={18} />
                        </IconButton>
                      </Tooltip>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        </Box>
        {pagination && (
          <div
            className="flex flex-col items-center justify-between gap-3 border-t p-4 sm:flex-row"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <TextField
              select
              size="small"
              label="Rows per page"
              value={appliedQuery.limit}
              onChange={(changeEvent) =>
                handleLimitChange(Number(changeEvent.target.value))
              }
              sx={{ ...textFieldSx, minWidth: 150 }}
              slotProps={{
                select: {
                  MenuProps: {
                    slotProps: {
                      paper: {
                        sx: {
                          backgroundColor: 'var(--color-background)',
                          color: 'var(--color-text)',
                          border: '1px solid var(--color-border)',
                          borderRadius: '12px',
                          mt: 0.5,
                          '& .MuiMenuItem-root:hover': {
                            backgroundColor:
                              'color-mix(in srgb, var(--color-primary) 14%, transparent)',
                          },
                          '& .MuiMenuItem-root.Mui-selected': {
                            backgroundColor:
                              'color-mix(in srgb, var(--color-primary) 22%, transparent)',
                          },
                        },
                      },
                    },
                  },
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
              count={Math.max(pagination.totalPages, 1)}
              page={appliedQuery.page}
              onChange={(_event, nextPage) =>
                handlePageChange(nextPage)
              }
              color="primary"
              shape="rounded"
              sx={{
                '& .MuiPaginationItem-root': {
                  color: 'var(--color-text)',
                },
                '& .MuiPaginationItem-root.Mui-selected': {
                  backgroundColor: 'var(--color-primary)',
                  color: 'var(--color-white)',
                },
              }}
            />
          </div>
        )}
      </div>

      <EventFormDialog
        open={formOpen}
        event={formEvent}
        onClose={() => setFormOpen(false)}
      />

      <ViewEventDialog
        event={viewTarget}
        onClose={() => setViewTarget(null)}
      />

      <DialogBox
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete event?"
        icon={<Trash2 size={24} />}
        tone="error"
        actions={
          <>
            <Button onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button
              variant="contained"
              onClick={handleDelete}
              sx={{
                backgroundColor: 'var(--color-error)',
                color: 'var(--color-white)',
                '&:hover': {
                  backgroundColor:
                    'color-mix(in srgb, var(--color-error) 82%, black)',
                },
              }}
            >
              Delete
            </Button>
          </>
        }
      >
        <p style={{ color: 'var(--color-muted)' }}>
          The selected event will be permanently removed.
        </p>
      </DialogBox>

      <DialogBox
        open={Boolean(seatTarget)}
        onClose={() => setSeatTarget(null)}
        title="Add available seats"
        icon={<Armchair size={24} />}
        actions={
          <>
            <Button onClick={() => setSeatTarget(null)}>Cancel</Button>
            <Button
              variant="contained"
              onClick={handleAddSeats}
              sx={primaryButtonSx}
            >
              Add seats
            </Button>
          </>
        }
      >
        <TextField
          fullWidth
          margin="dense"
          label="Seats to add"
          type="number"
          value={seatCount}
          onChange={(event) => setSeatCount(event.target.value)}
          sx={textFieldSx}
        />
      </DialogBox>
    </section>
  )
}

export default AdminEvents
