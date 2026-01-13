import express from 'express';
import {
  getTodayProgress,
  completeTask,
} from '../controllers/progress.controller.js';
import {
  authenticate,
  taskCompletionValidation,
} from '../middlewares/index.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.get('/today', getTodayProgress);
router.patch('/complete-task', taskCompletionValidation, completeTask);

export default router;
