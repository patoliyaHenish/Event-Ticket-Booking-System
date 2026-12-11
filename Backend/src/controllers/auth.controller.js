import {
  loginUser,
  logoutUser,
  registerUser
} from '../services/auth.service.js';
import {
  clearAuthTokenCookie,
  setAuthTokenCookie
} from '../utils/helper.js';

export const register = async (req, res, next) => {
  try {
    const user = await registerUser(req.body);

    return res.status(201).json({
      message: 'User registered successfully.',
      user
    });
  } catch (error) {
    if (error.code === 'VALIDATION_ERROR') {
      return res.status(400).json({ message: error.message });
    }

    if (error.code === 'USER_EXISTS') {
      return res.status(409).json({ message: error.message });
    }

    return next(error);
  }
};

export const logout = async (_req, res, next) => {
  try {
    const result = logoutUser();
    clearAuthTokenCookie(res);

    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const result = await loginUser(req.body);

    setAuthTokenCookie(res, result.token);

    return res.status(200).json({
      message: 'Login successful.',
      user: result.user
    });
  } catch (error) {
    if (error.code === 'VALIDATION_ERROR') {
      return res.status(400).json({ message: error.message });
    }

    if (error.code === 'INVALID_CREDENTIALS') {
      return res.status(401).json({ message: error.message });
    }

    return next(error);
  }
};

export default register;
