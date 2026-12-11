import * as yup from 'yup';

export const loginValidation = yup.object({
  email: yup
    .string()
    .trim()
    .email('Enter a valid email address.')
    .required('Email is required.')
    .lowercase(),
  password: yup
    .string()
    .required('Password is required.')
});

export default loginValidation;
