import express from 'express';
import {
  createOrUpdateCurriculum,
  getCurriculum,
  getAssignmentStatus,
  getAllCurricula,
} from '../controllers/admin.controller.js';
import {
  authenticate,
  isAdmin,
  curriculumValidation,
} from '../middlewares/index.js';

const router = express.Router();

// All routes require authentication AND admin role
router.use(authenticate, isAdmin);

router.post('/curriculum', curriculumValidation, createOrUpdateCurriculum);
router.get('/curriculum/all', getAllCurricula);
router.get('/curriculum/:year/:month', getCurriculum);
router.get('/assignments/status', getAssignmentStatus);

export default router;
