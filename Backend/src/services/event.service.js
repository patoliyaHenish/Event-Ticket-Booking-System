import eventRepository from '../repositories/event.repository.js';

const EVENT_NOT_FOUND = 'EVENT_NOT_FOUND';
const EVENT_HAS_BOOKINGS = 'EVENT_HAS_BOOKINGS';
const SEATS_BELOW_BOOKED = 'SEATS_BELOW_BOOKED';

const createError = (code, message) => {
  const error = new Error(message);
  error.code = code;
  return error;
};

export const createEventService = (repository) => ({
  createEvent: async (event) => repository.createEvent(event),

  listUpcomingEvents: async (filters) => {
    const [events, total] = await Promise.all([
      repository.findUpcomingEvents(filters),
      repository.countUpcomingEvents(filters)
    ]);

    return {
      events,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.ceil(total / filters.limit)
      }
    };
  },

  getEventById: async (eventId) => {
    const event = await repository.findEventById(eventId);

    if (!event) {
      throw createError(EVENT_NOT_FOUND, 'Event not found.');
    }

    return event;
  },

  getNextEventCode: async () => {
    const events = await repository.findEventCodes();
    const usedNumbers = new Set(
      events
        .map(({ event_code }) => event_code.match(/^EV(\d+)$/)?.[1])
        .filter(Boolean)
        .map(Number)
    );

    let nextNumber = 1;
    while (usedNumbers.has(nextNumber)) {
      nextNumber += 1;
    }

    return `EV${nextNumber}`;
  },

  updateEvent: async (eventId, event) => {
    const existingEvent = await repository.findEventById(eventId);

    if (!existingEvent) {
      throw createError(EVENT_NOT_FOUND, 'Event not found.');
    }

    const bookedTickets = await repository.getBookedTicketsCount(eventId);
    if (event.seats_available < bookedTickets) {
      throw createError(
        SEATS_BELOW_BOOKED,
        `Available seats cannot be lower than ${bookedTickets} booked tickets.`
      );
    }

    return repository.updateEvent(eventId, event);
  },

  deleteEvent: async (eventId) => {
    const existingEvent = await repository.findEventById(eventId);

    if (!existingEvent) {
      throw createError(EVENT_NOT_FOUND, 'Event not found.');
    }

    const bookingCount = await repository.countBookings(eventId);
    if (bookingCount > 0) {
      throw createError(
        EVENT_HAS_BOOKINGS,
        'Event cannot be deleted because bookings exist.'
      );
    }

    await repository.deleteEvent(eventId);
    return { message: 'Event deleted successfully.' };
  },

  addSeats: async (eventId, seats) => {
    const existingEvent = await repository.findEventById(eventId);

    if (!existingEvent) {
      throw createError(EVENT_NOT_FOUND, 'Event not found.');
    }

    return repository.addSeats(eventId, seats);
  }
});

const eventService = createEventService(eventRepository);

export const createEvent = (event) => eventService.createEvent(event);
export const getEvents = (filters) =>
  eventService.listUpcomingEvents(filters);
export const getEventById = (eventId) =>
  eventService.getEventById(eventId);
export const getNextEventCode = () =>
  eventService.getNextEventCode();
export const updateEvent = (eventId, event) =>
  eventService.updateEvent(eventId, event);
export const deleteEvent = (eventId) =>
  eventService.deleteEvent(eventId);
export const addSeats = (eventId, seats) =>
  eventService.addSeats(eventId, seats);

export default eventService;
