import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material'
import { useFormik } from 'formik'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import * as yup from 'yup'

import {
  useCreateEventMutation,
  useGetNextEventCodeQuery,
  useUpdateEventMutation,
} from '../../api/eventApi'
import { useSettings } from '../../context/settings'
import { getEventImageUrl } from '../../utils/eventImage'

const schema = yup.object({
  event_code: yup.string().trim().required('Event code is required.').max(50),
  name: yup.string().trim().required('Event name is required.').max(150),
  venue: yup.string().trim().required('Venue is required.').max(200),
  category: yup.string().trim().required('Category is required.').max(100),
  event_date: yup
    .date()
    .typeError('Event date must be valid.')
    .required('Event date is required.')
    .min(new Date(), 'Event date must be in the future.'),
  ticket_price: yup
    .number()
    .typeError('Ticket price must be a number.')
    .required('Ticket price is required.')
    .min(0, 'Ticket price must be at least 0.'),
  seats_available: yup
    .number()
    .integer('Seats must be an integer.')
    .typeError('Seats must be a number.')
    .required('Seats are required.')
    .min(0, 'Seats must be at least 0.'),
  status: yup
    .string()
    .oneOf(['active', 'cancelled', 'completed'], 'Invalid status.')
    .required('Status is required.'),
})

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

const toDatetimeLocal = (value) => {
  if (!value) return ''
  const date = new Date(value)
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 16)
}

function EventFormDialog({ open, event, onClose }) {
  const { theme } = useSettings()
  const [createEvent, createState] = useCreateEventMutation()
  const [updateEvent, updateState] = useUpdateEventMutation()
  const { data: nextCodeData } = useGetNextEventCodeQuery(undefined, {
    skip: !open || Boolean(event),
  })
  const isEditing = Boolean(event)
  const isLoading = createState.isLoading || updateState.isLoading
  const [imagePreview, setImagePreview] = useState('')

  const formik = useFormik({
    initialValues: {
      event_code: event?.event_code ?? nextCodeData?.event_code ?? '',
      name: event?.name ?? '',
      venue: event?.venue ?? '',
      category: event?.category ?? '',
      event_date: toDatetimeLocal(event?.event_date),
      ticket_price: event?.ticket_price ?? '',
      seats_available: event?.seats_available ?? '',
      status: event?.status ?? 'active',
      image: null,
    },
    enableReinitialize: true,
    validationSchema: schema,
    onSubmit: async (values) => {
      const payload = new FormData()
      payload.append('event_code', values.event_code)
      payload.append('name', values.name)
      payload.append('venue', values.venue)
      payload.append('category', values.category)
      payload.append(
        'event_date',
        new Date(values.event_date).toISOString(),
      )
      payload.append('ticket_price', Number(values.ticket_price))
      payload.append(
        'seats_available',
        Number(values.seats_available),
      )
      payload.append('status', values.status)
      if (values.image) {
        payload.append('image', values.image)
      }

      try {
        if (isEditing) {
          await updateEvent({ id: event.id, event: payload }).unwrap()
        } else {
          await createEvent(payload).unwrap()
        }

        toast.success(
          isEditing
            ? 'Event updated successfully.'
            : 'Event created successfully.',
        )
        onClose()
      } catch (error) {
        toast.error(error.data?.message || 'Unable to save event.')
      }
    },
  })

  useEffect(
    () => () => {
      if (imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview)
      }
    },
    [imagePreview],
  )

  const displayedImagePreview =
    formik.values.image && imagePreview
      ? imagePreview
      : getEventImageUrl(event?.image_url)

  const fieldSx = {
    '& .MuiInputBase-input': { color: 'var(--color-text)' },
    '& .MuiInputLabel-root': { color: 'var(--color-muted)' },
    '& .MuiInputLabel-root.Mui-focused': { color: 'var(--color-primary)' },
    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--color-border)' },
    '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: 'var(--color-primary)',
    },
    '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: 'var(--color-primary)',
    },
    '& .MuiSvgIcon-root': { color: 'var(--color-muted)' },
    '& input[type="datetime-local"]': {
      colorScheme: theme === 'dark' ? 'dark' : 'light',
    },
    '& input[type="datetime-local"]::-webkit-calendar-picker-indicator': {
      cursor: 'pointer',
    },
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: {
          sx: {
            backgroundColor: 'var(--color-background)',
            color: 'var(--color-text)',
            borderRadius: '20px',
            backgroundImage: 'none',
            border: '1px solid var(--color-border)',
          },
        },
      }}
    >
      <DialogTitle
        fontWeight={700}
        style={{
          color: 'var(--color-text)',
          borderBottom: '2px solid var(--color-primary)',
          paddingBottom: 8,
        }}
      >
        {isEditing ? 'Edit event' : 'Create event'}
      </DialogTitle>
      <form onSubmit={formik.handleSubmit} noValidate>
        <DialogContent className="grid gap-5 sm:grid-cols-2">
          {[
            ['event_code', 'Event code'],
            ['name', 'Event name'],
            ['venue', 'Venue'],
          ].map(([name, label]) => (
            <TextField
              key={name}
              fullWidth
              sx={fieldSx}
              id={name}
              name={name}
              label={label}
              value={formik.values[name]}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.submitCount > 0 && Boolean(formik.errors[name])}
              helperText={
                formik.submitCount > 0 ? formik.errors[name] : ''
              }
            />
          ))}
          <TextField
            fullWidth
            sx={fieldSx}
            select
            id="category"
            name="category"
            label="Category"
            value={formik.values.category}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.submitCount > 0 &&
              Boolean(formik.errors.category)
            }
            helperText={
              formik.submitCount > 0 ? formik.errors.category : ''
            }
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
            fullWidth
            sx={fieldSx}
            id="event_date"
            name="event_date"
            label="Event date"
            type="datetime-local"
            value={formik.values.event_date}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.submitCount > 0 && Boolean(formik.errors.event_date)
            }
            helperText={
              formik.submitCount > 0 ? formik.errors.event_date : ''
            }
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            fullWidth
            sx={fieldSx}
            id="ticket_price"
            name="ticket_price"
            label="Ticket price"
            type="number"
            value={formik.values.ticket_price}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.submitCount > 0 &&
              Boolean(formik.errors.ticket_price)
            }
            helperText={
              formik.submitCount > 0
                ? formik.errors.ticket_price
                : ''
            }
          />
          <TextField
            fullWidth
            sx={fieldSx}
            id="seats_available"
            name="seats_available"
            label="Available seats"
            type="number"
            value={formik.values.seats_available}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.submitCount > 0 &&
              Boolean(formik.errors.seats_available)
            }
            helperText={
              formik.submitCount > 0
                ? formik.errors.seats_available
                : ''
            }
          />
          <TextField
            fullWidth
            sx={fieldSx}
            select
            id="status"
            name="status"
            label="Status"
            value={formik.values.status}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.submitCount > 0 && Boolean(formik.errors.status)
            }
            helperText={
              formik.submitCount > 0 ? formik.errors.status : ''
            }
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
            {[
              { value: 'active', label: 'Active' },
              { value: 'cancelled', label: 'Cancelled' },
              { value: 'completed', label: 'Completed' },
            ].map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
          <div className="sm:col-span-2">
            <Button component="label" variant="outlined">
              Upload event image
              <input
                hidden
                accept="image/jpeg,image/png,image/webp"
                type="file"
                onChange={(changeEvent) => {
                  const file = changeEvent.currentTarget.files?.[0]
                  formik.setFieldValue('image', file ?? null)
                  setImagePreview(
                    file ? URL.createObjectURL(file) : '',
                  )
                }}
              />
            </Button>
            {formik.values.image && (
              <Typography
                component="span"
                className="ml-3"
                variant="body2"
              >
                {formik.values.image.name}
              </Typography>
            )}
            {displayedImagePreview && (
              <img
                src={displayedImagePreview}
                alt="Event preview"
                className="mt-3 h-40 w-full rounded-xl object-cover"
              />
            )}
          </div>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={isLoading}>
            {isLoading
              ? 'Saving...'
              : isEditing
                ? 'Update event'
                : 'Create event'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default EventFormDialog
