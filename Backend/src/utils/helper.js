import { ValidationError } from 'yup';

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