import * as yup from 'yup';

export const changePasswordValidation = yup.object({
  currentPassword: yup
    .string()
    .required('Current password is required.'),
  newPassword: yup
    .string()
    .required('New password is required.')
    .min(6, 'New password must be at least 6 characters.')
    .matches(
      /[A-Z]/,
      'New password must contain at least one uppercase letter.'
    )
    .matches(
      /[0-9]/,
      'New password must contain at least one number.'
    )
    .notOneOf(
      [yup.ref('currentPassword')],
      'New password must be different from current password.'
    )
});

export default changePasswordValidation;
