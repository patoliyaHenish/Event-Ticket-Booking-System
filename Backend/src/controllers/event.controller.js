import {
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  updateEvent
} from '../services/event.service.js';

const handleEventError = (error, res, next) => {
  if (error.code === 'EVENT_NOT_FOUND') {
    return res.status(404).json({ message: error.message });
  }

  if (error.code === 'EVENT_CODE_EXISTS') {
    return res.status(409).json({ message: error.message });
  }

  return next(error);
};

export const create = async (req, res, next) => {
  try {
    const event = await createEvent(req.body);
    return res.status(201).json({
      message: 'Event created successfully.',
      event
    });
  } catch (error) {
    return handleEventError(error, res, next);
  }
};

export const list = async (_req, res, next) => {
  try {
    const events = await getEvents();
    return res.status(200).json({ events });
  } catch (error) {
    return next(error);
  }
};

export const get = async (req, res, next) => {
  try {
    const event = await getEventById(req.params.id);
    return res.status(200).json({ event });
  } catch (error) {
    return handleEventError(error, res, next);
  }
};

export const update = async (req, res, next) => {
  try {
    const event = await updateEvent(req.params.id, req.body);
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
    const result = await deleteEvent(req.params.id);
    return res.status(200).json(result);
  } catch (error) {
    return handleEventError(error, res, next);
  }
};
