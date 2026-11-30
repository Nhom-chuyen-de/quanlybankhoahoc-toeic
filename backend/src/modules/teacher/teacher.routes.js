// backend/src/modules/teacher/teacher.routes.js
import { Router } from 'express';
import { teacherController } from './teacher.controller.js';
import { authMiddleware } from '../../middlewares/authMiddleware.js';
import { requireRole } from '../../middlewares/roleGuard.js';
import { ROLES } from '../../constants/roles.js';

const router = Router();

// Bắt buộc xác thực JWT và kiểm tra quyền Giảng viên / Quản trị viên
router.use(authMiddleware, requireRole([ROLES.TEACHER, ROLES.ADMIN]));

router.get('/dashboard', teacherController.getDashboard);
router.get('/submissions', teacherController.getSubmissions);
router.post('/submissions/:id/grade', teacherController.gradeSubmission);

export default router;
