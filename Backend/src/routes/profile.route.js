import express from 'express';

import {
  changePassword,
  getProfile
} from '../controllers/profile.controller.js';
import { authenticate } from '../middleware/authenticate.middleware.js';
import { validateRequest } from '../utils/helper.js';
import { changePasswordValidation } from '../validators/change-password.validation.js';

const router = express.Router();

router.get('/', authenticate, getProfile);
router.put(
  '/change-password',
  authenticate,
  validateRequest(changePasswordValidation),
  changePassword
);

export default router;
