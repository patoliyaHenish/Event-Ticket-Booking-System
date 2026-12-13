import express from 'express';
import authRoutes from './auth.route.js';
import profileRoutes from './profile.route.js';
import eventRoutes from './event.route.js';
import bookingRoutes from './booking.route.js';
import userRoutes from './user.route.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/events', eventRoutes);
router.use('/bookings', bookingRoutes);
router.use('/users', userRoutes);

export default router;
