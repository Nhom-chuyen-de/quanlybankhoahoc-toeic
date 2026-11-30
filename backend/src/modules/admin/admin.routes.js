// backend/src/modules/admin/admin.routes.js
import { Router } from 'express';
import { adminController } from './admin.controller.js';
import { authMiddleware } from '../../middlewares/authMiddleware.js';
import { requireRole } from '../../middlewares/roleGuard.js';
import { ROLES } from '../../constants/roles.js';

const router = Router();

// Bắt buộc xác thực JWT và kiểm tra quyền Quản trị viên (RBAC)
router.use(authMiddleware, requireRole([ROLES.ADMIN]));

router.get('/dashboard', adminController.getDashboard);
router.get('/users', adminController.getUsers);
router.post('/users', adminController.createUser);
router.patch('/users/:id/status', adminController.updateUserStatus);
router.get('/courses', adminController.getCourses);
router.get('/orders', adminController.getOrders);

export default router;
