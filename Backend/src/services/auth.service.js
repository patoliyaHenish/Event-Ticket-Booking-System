import bcrypt from 'bcryptjs';

import pool from '../config/db.js';

const USER_EXISTS = 'USER_EXISTS';
const VALIDATION_ERROR = 'VALIDATION_ERROR';

const createError = (code, message) => {
  const error = new Error(message);
  error.code = code;
  return error;
};

export const registerUser = async ({ name, email, password }) => {
  const normalizedName = typeof name === 'string' ? name.trim() : '';
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

  if (!normalizedName || !normalizedEmail || typeof password !== 'string' || !password) {
    throw createError(VALIDATION_ERROR, 'Name, email, and password are required.');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [normalizedName, normalizedEmail, hashedPassword, 'user']
    );

    return {
      id: result.insertId,
      name: normalizedName,
      email: normalizedEmail,
      role: 'user'
    };
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw createError(USER_EXISTS, 'A user with this email already exists.');
    }

    throw error;
  }
};

export default registerUser;
