import pool from '../config/db.js';

export const findAllUsers = async (filters = {}) => {
  const clauses = [];
  const values = [];

  if (filters.name) {
    clauses.push('u.name LIKE ?');
    values.push(`%${filters.name}%`);
  }
  if (filters.email) {
    clauses.push('u.email LIKE ?');
    values.push(`%${filters.email}%`);
  }
  if (filters.role) {
    clauses.push('u.role = ?');
    values.push(filters.role);
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';

  const [rows] = await pool.execute(
    `SELECT u.id, u.name, u.email, u.role, u.created_at, u.updated_at,
            COUNT(b.id) AS total_bookings,
            COALESCE(SUM(CASE WHEN b.status = 'confirmed' THEN b.tickets ELSE 0 END), 0) AS confirmed_tickets
     FROM users u
     LEFT JOIN bookings b ON b.user_id = u.id
     ${where}
     GROUP BY u.id
     ORDER BY u.created_at DESC`,
    values
  );

  return rows;
};

export default { findAllUsers };
