import express from 'express';

import { getAllUsers } from '../controllers/user.controller.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { authenticate } from '../middleware/authenticate.middleware.js';

const router = express.Router();

router.get('/', authenticate, requireAdmin, getAllUsers);

export default router;
