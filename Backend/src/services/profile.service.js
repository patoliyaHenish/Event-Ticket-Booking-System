import bcrypt from 'bcryptjs';

import pool from '../config/db.js';

const USER_NOT_FOUND = 'USER_NOT_FOUND';
const INVALID_CURRENT_PASSWORD = 'INVALID_CURRENT_PASSWORD';

const createError = (code, message) => {
  const error = new Error(message);
  error.code = code;
  return error;
};

export const getUserProfile = async (userId) => {
  const [users] = await pool.execute(
    'SELECT id, name, email, role FROM users WHERE id = ? LIMIT 1',
    [userId]
  );

  const user = users[0];
  if (!user) {
    throw createError(USER_NOT_FOUND, 'User not found.');
  }

  return user;
};

export const changeUserPassword = async (
  userId,
  currentPassword,
  newPassword
) => {
  const [users] = await pool.execute(
    'SELECT password FROM users WHERE id = ? LIMIT 1',
    [userId]
  );

  const user = users[0];
  if (!user) {
    throw createError(USER_NOT_FOUND, 'User not found.');
  }

  const passwordMatches = await bcrypt.compare(
    currentPassword,
    user.password
  );

  if (!passwordMatches) {
    throw createError(
      INVALID_CURRENT_PASSWORD,
      'Current password is incorrect.'
    );
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await pool.execute(
    'UPDATE users SET password = ? WHERE id = ?',
    [hashedPassword, userId]
  );

  return { message: 'Password changed successfully.' };
};

export default getUserProfile;
