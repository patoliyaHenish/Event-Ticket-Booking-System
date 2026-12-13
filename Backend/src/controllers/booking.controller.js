import bookingService from '../services/booking.service.js';

const handleBookingError = (error, res, next) => {
  if (error.code === 'EVENT_NOT_FOUND' || error.code === 'BOOKING_NOT_FOUND') {
    return res.status(404).json({ success: false, message: error.message });
  }

  if (error.code === 'BOOKING_FORBIDDEN') {
    return res.status(403).json({ success: false, message: error.message });
  }

  if (error.code === 'EVENT_STARTED') {
    return res.status(400).json({ success: false, message: error.message });
  }

  if (
    error.code === 'INSUFFICIENT_SEATS' ||
    error.code === 'BOOKING_ALREADY_CANCELLED'
  ) {
    return res.status(409).json({ success: false, message: error.message });
  }

  return next(error);
};

export const bookTickets = async (req, res, next) => {
  try {
    const booking = await bookingService.bookTickets({
      userId: req.user.id,
      eventId: req.validatedParams.id,
      tickets: req.body.tickets,
    });

    return res.status(201).json({
      success: true,
      message: 'Tickets booked successfully',
      data: { booking },
    });
  } catch (error) {
    return handleBookingError(error, res, next);
  }
};

export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getMyBookings({
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      data: { bookings },
    });
  } catch (error) {
    return next(error);
  }
};

export const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getAllBookings(req.query);

    return res.status(200).json({
      success: true,
      data: { bookings },
    });
  } catch (error) {
    return next(error);
  }
};

export const cancelBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.cancelBooking({
      bookingId: req.validatedParams.id,
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: { booking },
    });
  } catch (error) {
    return handleBookingError(error, res, next);
  }
};
