import pool from '../config/db.js';

const EVENT_NOT_FOUND = 'EVENT_NOT_FOUND';
const EVENT_CODE_EXISTS = 'EVENT_CODE_EXISTS';

const createError = (code, message) => {
  const error = new Error(message);
  error.code = code;
  return error;
};

const eventFields = [
  'id',
  'event_code',
  'name',
  'venue',
  'category',
  'event_date',
  'ticket_price',
  'seats_available',
  'created_at',
  'updated_at'
];

export const createEvent = async (event) => {
  try {
    const [result] = await pool.execute(
      'INSERT INTO events (event_code, name, venue, category, event_date, ticket_price, seats_available) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [
        event.event_code,
        event.name,
        event.venue,
        event.category,
        event.event_date,
        event.ticket_price,
        event.seats_available
      ]
    );

    return getEventById(result.insertId);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw createError(
        EVENT_CODE_EXISTS,
        'An event with this event code already exists.'
      );
    }

    throw error;
  }
};

export const getEvents = async () => {
  const [events] = await pool.execute(
    `SELECT ${eventFields.join(', ')} FROM events ORDER BY event_date ASC`
  );

  return events;
};

export const getEventById = async (eventId) => {
  const [events] = await pool.execute(
    `SELECT ${eventFields.join(', ')} FROM events WHERE id = ? LIMIT 1`,
    [eventId]
  );

  const event = events[0];
  if (!event) {
    throw createError(EVENT_NOT_FOUND, 'Event not found.');
  }

  return event;
};

export const updateEvent = async (eventId, event) => {
  try {
    const [result] = await pool.execute(
      'UPDATE events SET event_code = ?, name = ?, venue = ?, category = ?, event_date = ?, ticket_price = ?, seats_available = ? WHERE id = ?',
      [
        event.event_code,
        event.name,
        event.venue,
        event.category,
        event.event_date,
        event.ticket_price,
        event.seats_available,
        eventId
      ]
    );

    if (result.affectedRows === 0) {
      throw createError(EVENT_NOT_FOUND, 'Event not found.');
    }

    return getEventById(eventId);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw createError(
        EVENT_CODE_EXISTS,
        'An event with this event code already exists.'
      );
    }

    throw error;
  }
};

export const deleteEvent = async (eventId) => {
  const [result] = await pool.execute(
    'DELETE FROM events WHERE id = ?',
    [eventId]
  );

  if (result.affectedRows === 0) {
    throw createError(EVENT_NOT_FOUND, 'Event not found.');
  }

  return { message: 'Event deleted successfully.' };
};

export default createEvent;
