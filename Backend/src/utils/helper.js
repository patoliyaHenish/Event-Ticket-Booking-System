import { ValidationError } from 'yup';

export const AUTH_TOKEN_COOKIE = 'auth_token';

export const setAuthTokenCookie = (res, token) => {
  res.cookie(AUTH_TOKEN_COOKIE, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
};

export const clearAuthTokenCookie = (res) => {
  res.clearCookie(AUTH_TOKEN_COOKIE, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production'
  });
};

export const getAuthTokenCookie = (cookieHeader = '') => {
  const cookies = cookieHeader.split(';');
  const tokenCookie = cookies.find((cookie) =>
    cookie.trim().startsWith(`${AUTH_TOKEN_COOKIE}=`)
  );

  return tokenCookie
    ? decodeURIComponent(
        tokenCookie.trim().slice(`${AUTH_TOKEN_COOKIE}=`.length)
      )
    : null;
};

export const validateRequest = (schema) => async (req, res, next) => {
  try {
    req.body = await schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    return next();
  } catch (error) {
    if (!(error instanceof ValidationError)) {
      return next(error);
    }

    return res.status(400).json({
      message: 'Validation failed.',
      errors: error.inner.map(({ path, message }) => ({
        field: path,
        message
      }))
    });
  }
};

export default validateRequest;