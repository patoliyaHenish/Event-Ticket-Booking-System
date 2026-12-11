import express from 'express';
import {
  login,
  logout,
  register
} from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/authenticate.middleware.js';
import { validateRequest } from '../utils/helper.js';
import { registerValidation } from '../validators/register.validation.js';
import { loginValidation } from '../validators/login.validation.js';

const router = express.Router();

router.post('/register', validateRequest(registerValidation), register);
router.post('/login', validateRequest(loginValidation), login);
router.post('/logout', authenticate, logout);

export default router;
