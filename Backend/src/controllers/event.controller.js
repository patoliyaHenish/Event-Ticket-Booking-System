import eventService from '../services/event.service.js';

const handleEventError = (error, res, next) => {
  if (error.code === 'EVENT_NOT_FOUND') {
    return res.status(404).json({ message: error.message });
  }

  if (
    error.code === 'EVENT_CODE_EXISTS' ||
    error.code === 'EVENT_HAS_BOOKINGS' ||
    error.code === 'SEATS_BELOW_BOOKED'
  ) {
    return res.status(409).json({ message: error.message });
  }

  return next(error);
};

export const create = async (req, res, next) => {
  try {
    const event = await eventService.createEvent(req.body);
    return res.status(201).json({
      message: 'Event created successfully.',
      event
    });
  } catch (error) {
    return handleEventError(error, res, next);
  }
};

export const list = async (req, res, next) => {
  try {
    const result = await eventService.listUpcomingEvents(
      req.validatedQuery
    );
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
};

export const get = async (req, res, next) => {
  try {
    const event = await eventService.getEventById(
      req.validatedParams.id
    );
    return res.status(200).json({ event });
  } catch (error) {
    return handleEventError(error, res, next);
  }
};

export const getNextCode = async (_req, res, next) => {
  try {
    const eventCode = await eventService.getNextEventCode();
    return res.status(200).json({ event_code: eventCode });
  } catch (error) {
    return next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const event = await eventService.updateEvent(
      req.validatedParams.id,
      req.body
    );
    return res.status(200).json({
      message: 'Event updated successfully.',
      event
    });
  } catch (error) {
    return handleEventError(error, res, next);
  }
};

export const remove = async (req, res, next) => {
  try {
    const result = await eventService.deleteEvent(
      req.validatedParams.id
    );
    return res.status(200).json(result);
  } catch (error) {
    return handleEventError(error, res, next);
  }
};

export const addSeats = async (req, res, next) => {
  try {
    const event = await eventService.addSeats(
      req.validatedParams.id,
      req.body.seats
    );
    return res.status(200).json({
      message: 'Seats added successfully.',
      event
    });
  } catch (error) {
    return handleEventError(error, res, next);
  }
};
