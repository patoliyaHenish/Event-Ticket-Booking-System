import * as yup from 'yup';

export const registerValidation = yup.object({
  name: yup
    .string()
    .trim()
    .required('Name is required.')
    .min(2, 'Name must be at least 2 characters.'),
  email: yup
    .string()
    .trim()
    .email('Enter a valid email address.')
    .required('Email is required.')
    .lowercase(),
  password: yup
    .string()
    .required('Password is required.')
    .min(6, 'Password must be at least 6 characters.')
    .matches(
      /[A-Z]/,
      'Password must contain at least one uppercase letter.'
    )
    .matches(
      /[0-9]/,
      'Password must contain at least one number.'
    )
});

export default registerValidation;