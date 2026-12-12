import * as yup from 'yup';

const futureDate = () =>
  yup
    .date()
    .typeError('Event date must be a valid date.')
    .required('Event date is required.')
    .test(
      'future-date',
      'Event date must be in the future.',
      (value) => value instanceof Date && value > new Date()
    );

export const eventValidation = yup.object({
  event_code: yup
    .string()
    .trim()
    .required('Event code is required.')
    .max(50, 'Event code must be 50 characters or fewer.'),
  name: yup
    .string()
    .trim()
    .required('Event name is required.')
    .max(150, 'Event name must be 150 characters or fewer.'),
  venue: yup
    .string()
    .trim()
    .required('Venue is required.')
    .max(200, 'Venue must be 200 characters or fewer.'),
  category: yup
    .string()
    .trim()
    .required('Category is required.')
    .max(100, 'Category must be 100 characters or fewer.'),
  event_date: futureDate(),
  ticket_price: yup
    .number()
    .typeError('Ticket price must be a number.')
    .required('Ticket price is required.')
    .min(0, 'Ticket price must be at least 0.'),
  seats_available: yup
    .number()
    .integer('Seats available must be an integer.')
    .typeError('Seats available must be a number.')
    .required('Seats available is required.')
    .min(0, 'Seats available must be at least 0.'),
  image_url: yup
    .string()
    .trim()
    .max(255, 'Image URL must be 255 characters or fewer.')
    .notRequired(),
  status: yup
    .string()
    .trim()
    .oneOf(['active', 'cancelled', 'completed'], 'Status must be active, cancelled, or completed.')
    .default('active')
    .notRequired()
});

export const eventIdValidation = yup.object({
  id: yup
    .number()
    .integer('Event ID must be an integer.')
    .positive('Event ID must be positive.')
    .typeError('Event ID must be a number.')
    .required('Event ID is required.')
});

export const eventQueryValidation = yup.object({
  search: yup.string().trim().max(150).notRequired(),
  eventCode: yup.string().trim().max(50).notRequired(),
  name: yup.string().trim().max(150).notRequired(),
  venue: yup.string().trim().max(200).notRequired(),
  category: yup.string().trim().max(100).notRequired(),
  status: yup
    .string()
    .trim()
    .oneOf(['active', 'cancelled', 'completed'], 'Status must be active, cancelled, or completed.')
    .notRequired(),
  date: yup
    .date()
    .typeError('Date filter must be a valid date.')
    .notRequired(),
  dateTime: yup
    .date()
    .typeError('Date and time filter must be valid.')
    .notRequired(),
  minPrice: yup
    .number()
    .typeError('Minimum price must be a number.')
    .min(0, 'Minimum price must be at least 0.')
    .notRequired(),
  maxPrice: yup
    .number()
    .typeError('Maximum price must be a number.')
    .min(0, 'Maximum price must be at least 0.')
    .test(
      'max-price',
      'Maximum price must be greater than or equal to minimum price.',
      function (value) {
        const minPrice = this.parent.minPrice;
        return value === undefined || minPrice === undefined || value >= minPrice;
      }
    )
    .notRequired(),
  seatsAvailable: yup
    .number()
    .integer('Available seats must be an integer.')
    .min(0, 'Available seats must be at least 0.')
    .typeError('Available seats must be a number.')
    .notRequired(),
  page: yup
    .number()
    .integer('Page must be an integer.')
    .positive('Page must be positive.')
    .default(1),
  limit: yup
    .number()
    .integer('Limit must be an integer.')
    .min(1, 'Limit must be at least 1.')
    .max(100, 'Limit must be 100 or fewer.')
    .default(10)
});

export const addSeatsValidation = yup.object({
  seats: yup
    .number()
    .integer('Seats must be an integer.')
    .positive('Seats must be a positive integer.')
    .typeError('Seats must be a number.')
    .required('Seats is required.')
});
