import express from 'express';

const router = express.Router();

router.use((_req, res) => {
  res.status(501).json({ message: 'Authentication endpoints are not implemented.' });
});

export default router;
