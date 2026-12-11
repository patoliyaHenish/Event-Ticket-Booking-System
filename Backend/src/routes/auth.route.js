import express from 'express';
import { register } from '../controllers/auth.controller.js';
import { validateRequest } from '../utils/helper.js';
import { registerValidation } from '../validators/register.validation.js';

const router = express.Router();

router.post('/register', validateRequest(registerValidation), register);

export default router;
