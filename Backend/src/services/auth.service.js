import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import pool from '../config/db.js';

const USER_EXISTS = 'USER_EXISTS';
const VALIDATION_ERROR = 'VALIDATION_ERROR';
const INVALID_CREDENTIALS = 'INVALID_CREDENTIALS';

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

export const loginUser = async ({ email, password }) => {
  const normalizedEmail =
    typeof email === 'string' ? email.trim().toLowerCase() : '';

  if (!normalizedEmail || typeof password !== 'string' || !password) {
    throw createError(
      VALIDATION_ERROR,
      'Email and password are required.'
    );
  }

  const [users] = await pool.execute(
    'SELECT id, name, email, password, role FROM users WHERE email = ? LIMIT 1',
    [normalizedEmail]
  );

  const user = users[0];
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw createError(
      INVALID_CREDENTIALS,
      'Invalid email or password.'
    );
  }

  const secret = process.env.JWT_SECRET || process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET or SESSION_SECRET is not configured.');
  }

  const token = jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role
    },
    secret,
    { expiresIn: '7d' }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  };
};

export const logoutUser = () => ({
  message: 'Logout successful.'
});

export default registerUser;
