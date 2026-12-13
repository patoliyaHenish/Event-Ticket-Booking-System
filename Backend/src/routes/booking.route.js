import express from 'express';

import { cancelBooking, getAllBookings, getMyBookings } from '../controllers/booking.controller.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { authenticate } from '../middleware/authenticate.middleware.js';
import { validateRequest } from '../utils/helper.js';
import { bookingIdValidation } from '../validators/booking.validator.js';

const router = express.Router();

router.get('/', authenticate, requireAdmin, getAllBookings);
router.get('/me', authenticate, getMyBookings);

router.post(
  '/:id/cancel',
  authenticate,
  validateRequest(bookingIdValidation, 'params'),
  cancelBooking
);

export default router;
