import * as yup from 'yup';

export const bookTicketsValidation = yup
  .object({
    tickets: yup
      .number()
      .strict()
      .typeError('Tickets must be a whole number.')
      .integer('Tickets must be a whole number.')
      .min(1, 'Tickets must be at least 1.')
      .required('Tickets is required.'),
  })
  .noUnknown(true, 'Unexpected request fields are not allowed.');

export const bookingIdValidation = yup.object({
  id: yup
    .number()
    .integer('Booking ID must be an integer.')
    .positive('Booking ID must be positive.')
    .typeError('Booking ID must be a number.')
    .required('Booking ID is required.'),
});
