import pool from '../config/db.js';

const createError = (code, message) => {
  const error = new Error(message);
  error.code = code;
  return error;
};

export const bookTicketsTransaction = async ({ userId, eventId, tickets }) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [events] = await connection.execute(
      'SELECT id, ticket_price, seats_available, event_date FROM events WHERE id = ? FOR UPDATE',
      [eventId]
    );

    if (events.length === 0) {
      throw createError('EVENT_NOT_FOUND', 'Event not found.');
    }

    const event = events[0];

    if (new Date(event.event_date) <= new Date()) {
      throw createError('EVENT_STARTED', 'Cannot book tickets for an event that has already started.');
    }

    if (event.seats_available < tickets) {
      throw createError('INSUFFICIENT_SEATS', 'Not enough seats available.');
    }

    const totalPrice = (Number(event.ticket_price) * tickets).toFixed(2);

    const [insertResult] = await connection.execute(
      "INSERT INTO bookings (user_id, event_id, tickets, total_price, status) VALUES (?, ?, ?, ?, 'confirmed')",
      [userId, eventId, tickets, totalPrice]
    );

    await connection.execute(
      'UPDATE events SET seats_available = seats_available - ? WHERE id = ?',
      [tickets, eventId]
    );

    await connection.commit();

    return {
      id: insertResult.insertId,
      user_id: userId,
      event_id: eventId,
      tickets,
      total_price: totalPrice,
      status: 'confirmed',
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const findBookingsByUserId = async (userId) => {
  const [rows] = await pool.execute(
    `SELECT b.id, b.event_id, e.name AS event_name, e.venue, e.event_date, b.tickets, b.total_price, b.booked_at, b.status, b.status_updated_at
     FROM bookings b
     INNER JOIN events e ON e.id = b.event_id
     WHERE b.user_id = ?
     ORDER BY b.booked_at DESC`,
    [userId]
  );

  return rows;
};

export const findAllBookings = async (filters = {}) => {
  const clauses = [];
  const values = [];

  if (filters.userName) {
    clauses.push('u.name LIKE ?');
    values.push(`%${filters.userName}%`);
  }
  if (filters.userEmail) {
    clauses.push('u.email LIKE ?');
    values.push(`%${filters.userEmail}%`);
  }
  if (filters.eventCode) {
    clauses.push('e.event_code LIKE ?');
    values.push(`%${filters.eventCode}%`);
  }
  if (filters.eventName) {
    clauses.push('e.name LIKE ?');
    values.push(`%${filters.eventName}%`);
  }
  if (filters.status) {
    clauses.push('b.status = ?');
    values.push(filters.status);
  }
  if (filters.bookedAt) {
    clauses.push('DATE(b.booked_at) = ?');
    values.push(filters.bookedAt);
  }
  if (filters.cancelledAt) {
    clauses.push("b.status = 'cancelled' AND DATE(b.status_updated_at) = ?");
    values.push(filters.cancelledAt);
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';

  const [rows] = await pool.execute(
    `SELECT b.id, b.user_id, u.name AS user_name, u.email AS user_email,
            b.event_id, e.event_code, e.name AS event_name, e.venue, e.event_date,
            b.tickets, b.total_price, b.booked_at, b.status, b.status_updated_at
     FROM bookings b
     INNER JOIN users u ON u.id = b.user_id
     INNER JOIN events e ON e.id = b.event_id
     ${where}
     ORDER BY b.booked_at DESC`,
    values
  );

  return rows;
};

export const cancelBookingTransaction = async ({ bookingId, userId }) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [bookings] = await connection.execute(
      'SELECT id, user_id, event_id, tickets, status FROM bookings WHERE id = ? FOR UPDATE',
      [bookingId]
    );

    if (bookings.length === 0) {
      throw createError('BOOKING_NOT_FOUND', 'Booking not found.');
    }

    const booking = bookings[0];

    if (booking.user_id !== userId) {
      throw createError('BOOKING_FORBIDDEN', 'You are not allowed to cancel this booking.');
    }

    if (booking.status === 'cancelled') {
      throw createError('BOOKING_ALREADY_CANCELLED', 'Booking is already cancelled.');
    }

    const [events] = await connection.execute(
      'SELECT id, event_date FROM events WHERE id = ? FOR UPDATE',
      [booking.event_id]
    );

    if (events.length === 0) {
      throw createError('EVENT_NOT_FOUND', 'Event not found.');
    }

    if (new Date(events[0].event_date) <= new Date()) {
      throw createError('EVENT_STARTED', 'Cannot cancel booking after the event has started.');
    }

    await connection.execute(
      "UPDATE bookings SET status = 'cancelled', status_updated_at = NOW() WHERE id = ?",
      [bookingId]
    );

    await connection.execute(
      'UPDATE events SET seats_available = seats_available + ? WHERE id = ?',
      [booking.tickets, booking.event_id]
    );

    await connection.commit();

    return {
      id: booking.id,
      event_id: booking.event_id,
      tickets: booking.tickets,
      status: 'cancelled',
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export default {
  bookTicketsTransaction,
  findBookingsByUserId,
  findAllBookings,
  cancelBookingTransaction,
};
