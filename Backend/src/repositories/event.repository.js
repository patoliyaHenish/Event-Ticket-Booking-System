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

const buildUpcomingWhere = ({
  search,
  name,
  venue,
  category,
  date,
  minPrice,
  maxPrice
}) => {
  const clauses = ['event_date >= NOW()'];
  const values = [];

  if (search) {
    clauses.push(
      '(event_code LIKE ? OR name LIKE ? OR venue LIKE ? OR category LIKE ?)'
    );
    const searchValue = `%${search}%`;
    values.push(searchValue, searchValue, searchValue, searchValue);
  }

  if (name) {
    clauses.push('name LIKE ?');
    values.push(`%${name}%`);
  }

  if (venue) {
    clauses.push('venue LIKE ?');
    values.push(`%${venue}%`);
  }

  if (category) {
    clauses.push('category LIKE ?');
    values.push(`%${category}%`);
  }

  if (date) {
    clauses.push('DATE(event_date) = ?');
    values.push(date.toISOString().slice(0, 10));
  }

  if (minPrice !== undefined) {
    clauses.push('ticket_price >= ?');
    values.push(minPrice);
  }

  if (maxPrice !== undefined) {
    clauses.push('ticket_price <= ?');
    values.push(maxPrice);
  }

  return {
    where: clauses.join(' AND '),
    values
  };
};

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

    return findEventById(result.insertId);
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

export const findUpcomingEvents = async (filters) => {
  const { where, values } = buildUpcomingWhere(filters);
  const offset = (filters.page - 1) * filters.limit;
  const [events] = await pool.execute(
    `SELECT ${eventFields.join(', ')} FROM events WHERE ${where} ORDER BY event_date ASC LIMIT ? OFFSET ?`,
    [...values, filters.limit, offset]
  );

  return events;
};

export const countUpcomingEvents = async (filters) => {
  const { where, values } = buildUpcomingWhere(filters);
  const [rows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM events WHERE ${where}`,
    values
  );

  return Number(rows[0]?.total ?? 0);
};

export const findEventById = async (eventId) => {
  const [events] = await pool.execute(
    `SELECT ${eventFields.join(', ')} FROM events WHERE id = ? LIMIT 1`,
    [eventId]
  );

  return events[0] ?? null;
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
      const existingEvent = await findEventById(eventId);
      if (!existingEvent) {
        throw createError(EVENT_NOT_FOUND, 'Event not found.');
      }

      return existingEvent;
    }

    return findEventById(eventId);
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
  try {
    const [result] = await pool.execute(
      'DELETE FROM events WHERE id = ?',
      [eventId]
    );

    if (result.affectedRows === 0) {
      throw createError(EVENT_NOT_FOUND, 'Event not found.');
    }

    return true;
  } catch (error) {
    if (
      error.code === 'ER_ROW_IS_REFERENCED' ||
      error.code === 'ER_ROW_IS_REFERENCED_2'
    ) {
      throw createError(
        'EVENT_HAS_BOOKINGS',
        'Event cannot be deleted because bookings exist.'
      );
    }

    throw error;
  }
};

export const countBookings = async (eventId) => {
  const [rows] = await pool.execute(
    'SELECT COUNT(*) AS count FROM bookings WHERE event_id = ?',
    [eventId]
  );

  return Number(rows[0]?.count ?? 0);
};

export const getBookedTicketsCount = async (eventId) => {
  const [rows] = await pool.execute(
    "SELECT COALESCE(SUM(tickets), 0) AS booked FROM bookings WHERE event_id = ? AND status = 'confirmed'",
    [eventId]
  );

  return Number(rows[0]?.booked ?? 0);
};

export const addSeats = async (eventId, seats) => {
  const [result] = await pool.execute(
    'UPDATE events SET seats_available = seats_available + ? WHERE id = ?',
    [seats, eventId]
  );

  if (result.affectedRows === 0) {
    throw createError(EVENT_NOT_FOUND, 'Event not found.');
  }

  return findEventById(eventId);
};

export const eventRepository = {
  createEvent,
  findUpcomingEvents,
  countUpcomingEvents,
  findEventById,
  updateEvent,
  deleteEvent,
  countBookings,
  getBookedTicketsCount,
  addSeats
};

export default eventRepository;
