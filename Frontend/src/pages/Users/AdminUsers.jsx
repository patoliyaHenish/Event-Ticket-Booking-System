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
import { useState } from 'react'

import { useGetAllUsersQuery } from '../../api/userApi'

const formatDate = (value) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))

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
  name: '',
  email: '',
  role: '',
}

function AdminUsers() {
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [filters, setFilters] = useState(emptyFilters)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const { data, isLoading, isError } = useGetAllUsersQuery(filters)

  const users = data?.data?.users ?? []

  const updateFilter = (key, value) => {
    setPage(1)
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  const totalPages = Math.max(Math.ceil(users.length / limit), 1)
  const safePage = Math.min(page, totalPages)
  const paginatedUsers = users.slice((safePage - 1) * limit, safePage * limit)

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
            Users Management
          </Typography>
          <Typography variant="body2" style={{ color: 'var(--color-muted)' }}>
            {users.length} user(s) found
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
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <TextField
                size="small"
                label="Name"
                value={filters.name}
                onChange={(e) => updateFilter('name', e.target.value)}
                sx={textFieldSx}
              />
              <TextField
                size="small"
                label="Email"
                value={filters.email}
                onChange={(e) => updateFilter('email', e.target.value)}
                sx={textFieldSx}
              />
              <TextField
                select
                size="small"
                label="Role"
                value={filters.role}
                onChange={(e) => updateFilter('role', e.target.value)}
                sx={textFieldSx}
                slotProps={{
                  select: {
                    MenuProps: { slotProps: { paper: { sx: menuPaperSx } } },
                  },
                }}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="user">User</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
              </TextField>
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
                  'Name',
                  'Email',
                  'Role',
                  'Bookings',
                  'Confirmed Tickets',
                  'Joined At',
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
                  <TableCell colSpan={7} sx={{ color: 'var(--color-muted)' }}>
                    Loading users...
                  </TableCell>
                </TableRow>
              ) : isError ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ color: 'var(--color-error)' }}>
                    Failed to load users.
                  </TableCell>
                </TableRow>
              ) : paginatedUsers.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    align="center"
                    sx={{ py: 6, color: 'var(--color-muted)' }}
                  >
                    No users found.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedUsers.map((user) => {
                  const isAdminRole = user.role === 'admin'
                  return (
                    <TableRow
                      key={user.id}
                      sx={{
                        '&:hover': {
                          backgroundColor:
                            'color-mix(in srgb, var(--color-primary) 5%, transparent)',
                        },
                      }}
                    >
                      <TableCell sx={{ color: 'var(--color-text)' }}>
                        #{user.id}
                      </TableCell>
                      <TableCell>
                        <Typography
                          fontWeight={600}
                          variant="body2"
                          style={{ color: 'var(--color-text)' }}
                        >
                          {user.name}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ color: 'var(--color-muted)' }}>
                        {user.email}
                      </TableCell>
                      <TableCell>
                        <span
                          className="rounded-full px-3 py-1 text-xs font-semibold capitalize"
                          style={{
                            color: isAdminRole
                              ? 'var(--color-accent)'
                              : 'var(--color-primary)',
                            backgroundColor: isAdminRole
                              ? 'color-mix(in srgb, var(--color-accent) 14%, transparent)'
                              : 'color-mix(in srgb, var(--color-primary) 12%, transparent)',
                          }}
                        >
                          {user.role}
                        </span>
                      </TableCell>
                      <TableCell sx={{ color: 'var(--color-text)' }}>
                        {user.total_bookings ?? 0}
                      </TableCell>
                      <TableCell sx={{ color: 'var(--color-text)' }}>
                        {user.confirmed_tickets ?? 0}
                      </TableCell>
                      <TableCell sx={{ color: 'var(--color-muted)' }}>
                        {formatDate(user.created_at)}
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

export default AdminUsers
