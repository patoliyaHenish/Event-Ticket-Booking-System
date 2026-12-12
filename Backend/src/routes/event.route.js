import express from 'express';

import {
  addSeats,
  create,
  get,
  getNextCode,
  list,
  remove,
  update
} from '../controllers/event.controller.js';
import { bookTickets } from '../controllers/booking.controller.js';
import { authenticate } from '../middleware/authenticate.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { uploadEventImage } from '../middleware/upload.middleware.js';
import { validateRequest } from '../utils/helper.js';
import {
  addSeatsValidation,
  eventIdValidation,
  eventQueryValidation,
  eventValidation
} from '../validators/event.validation.js';
import { bookTicketsValidation } from '../validators/booking.validator.js';

const router = express.Router();

router.get(
  '/next-code',
  authenticate,
  requireAdmin,
  getNextCode
);

router.get(
  '/',
  validateRequest(eventQueryValidation, 'query'),
  list
);

router.get(
  '/:id',
  validateRequest(eventIdValidation, 'params'),
  get
);

router.post(
  '/:id/book',
  authenticate,
  validateRequest(eventIdValidation, 'params'),
  validateRequest(bookTicketsValidation, 'body'),
  bookTickets
);

router.post(
  '/',
  authenticate,
  requireAdmin,
  uploadEventImage,
  validateRequest(eventValidation),
  create
);

router.put(
  '/:id',
  authenticate,
  requireAdmin,
  validateRequest(eventIdValidation, 'params'),
  uploadEventImage,
  validateRequest(eventValidation),
  update
);

router.delete(
  '/:id',
  authenticate,
  requireAdmin,
  validateRequest(eventIdValidation, 'params'),
  remove
);

router.patch(
  '/:id/seats',
  authenticate,
  requireAdmin,
  validateRequest(eventIdValidation, 'params'),
  validateRequest(addSeatsValidation),
  addSeats
);

export default router;
