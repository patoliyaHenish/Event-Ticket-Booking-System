import * as yup from 'yup';

const futureDate = () =>
  yup
    .date()
    .typeError('Event date must be a valid date.')
    .required('Event date is required.')
    .min(new Date(), 'Event date must be in the future.');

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
    .min(0, 'Seats available must be at least 0.')
});

export default eventValidation;
