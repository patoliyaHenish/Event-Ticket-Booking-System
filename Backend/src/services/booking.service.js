import bookingRepository from '../repositories/booking.repository.js';

export const createBookingService = (repository = bookingRepository) => ({
  bookTickets: async ({ userId, eventId, tickets }) =>
    repository.bookTicketsTransaction({ userId, eventId, tickets }),
});

const bookingService = createBookingService();

export default bookingService;
