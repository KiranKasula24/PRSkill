import express from 'express';
import { getAllUsers, getUserProfile } from '../controllers/user.controller.js';
import { authenticate, userIdValidation } from '../middlewares/index.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.get('/all', getAllUsers);
router.get('/:userId/profile', userIdValidation, getUserProfile);

export default router;
