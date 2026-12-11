import pool from '../config/db.js';

const USER_NOT_FOUND = 'USER_NOT_FOUND';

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

export default getUserProfile;
