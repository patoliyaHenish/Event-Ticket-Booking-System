import express from 'express';

import { getProfile } from '../controllers/profile.controller.js';
import { authenticate } from '../middleware/authenticate.middleware.js';

const router = express.Router();

router.get('/', authenticate, getProfile);

export default router;
