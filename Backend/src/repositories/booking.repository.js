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

export default {
  bookTicketsTransaction,
};
