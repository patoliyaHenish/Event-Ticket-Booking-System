import bookingRepository from '../repositories/booking.repository.js';

export const createBookingService = (repository = bookingRepository) => ({
  bookTickets: async ({ userId, eventId, tickets }) =>
    repository.bookTicketsTransaction({ userId, eventId, tickets }),
  getMyBookings: async ({ userId }) =>
    repository.findBookingsByUserId(userId),
  getAllBookings: async (filters = {}) => repository.findAllBookings(filters),
  cancelBooking: async ({ bookingId, userId }) =>
    repository.cancelBookingTransaction({ bookingId, userId }),
});

const bookingService = createBookingService();

export default bookingService;
