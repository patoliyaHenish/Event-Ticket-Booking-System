import express from 'express';

import {
  create,
  get,
  list,
  remove,
  update
} from '../controllers/event.controller.js';
import {
  authenticate,
  requireAdmin
} from '../middleware/authenticate.middleware.js';
import { validateRequest } from '../utils/helper.js';
import { eventValidation } from '../validators/event.validation.js';

const router = express.Router();

router.use(authenticate, requireAdmin);
router.post('/', validateRequest(eventValidation), create);
router.get('/', list);
router.get('/:id', get);
router.put('/:id', validateRequest(eventValidation), update);
router.delete('/:id', remove);

export default router;
