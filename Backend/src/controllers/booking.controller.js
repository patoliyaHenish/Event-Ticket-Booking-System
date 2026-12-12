import bookingService from '../services/booking.service.js';

const handleBookingError = (error, res, next) => {
  if (error.code === 'EVENT_NOT_FOUND') {
    return res.status(404).json({ success: false, message: error.message });
  }

  if (error.code === 'EVENT_STARTED') {
    return res.status(400).json({ success: false, message: error.message });
  }

  if (error.code === 'INSUFFICIENT_SEATS') {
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
