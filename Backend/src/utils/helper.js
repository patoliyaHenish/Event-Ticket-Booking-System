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

export const validateRequest =
  (schema, source = 'body') => async (req, res, next) => {
    try {
      const value = source === 'body' ? req.body : req[source];
      const validated = await schema.validate(value, {
        abortEarly: false,
        stripUnknown: true
      });

      if (source === 'body') {
        req.body = validated;
      } else if (source === 'query') {
        req.validatedQuery = validated;
      } else if (source === 'params') {
        req.validatedParams = validated;
      }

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