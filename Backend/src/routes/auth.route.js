import express from 'express';
import { login, register } from '../controllers/auth.controller.js';
import { validateRequest } from '../utils/helper.js';
import { registerValidation } from '../validators/register.validation.js';
import { loginValidation } from '../validators/login.validation.js';

const router = express.Router();

router.post('/register', validateRequest(registerValidation), register);
router.post('/login', validateRequest(loginValidation), login);

export default router;
