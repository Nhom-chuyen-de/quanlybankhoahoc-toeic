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
router.get('/dashboard/user-scores', adminController.getUserScores);
router.get('/moderation', adminController.getModeration);
router.post('/moderation/:id/approve', adminController.approveModeration);
router.post('/moderation/:id/reject', adminController.rejectModeration);
router.get('/classes', adminController.getClasses);
router.post('/classes', adminController.createClass);
router.get('/classes/:id', adminController.getClassById);
router.put('/classes/:id', adminController.updateClass);
router.delete('/classes/:id', adminController.deleteClass);
router.patch('/classes/:id/status', adminController.updateClassStatus);
router.post('/classes/:id/students', adminController.addStudentToClass);
router.patch('/classes/:id/students/:studentId', adminController.updateStudentInClass);
router.get('/users', adminController.getUsers);
router.post('/users', adminController.createUser);
router.patch('/users/:id/status', adminController.updateUserStatus);
router.get('/courses', adminController.getCourses);
router.get('/orders', adminController.getOrders);
router.get('/orders/:id', adminController.getOrderById);
router.post('/orders/:id/invoice', adminController.createInvoice);

router.get('/payments', adminController.getPayments);
router.post('/payments/:id/manual-confirm', adminController.manualConfirmPayment);

router.get('/payment-gateways', adminController.getPaymentGateways);
router.post('/payment-gateways', adminController.createPaymentGateway);
router.put('/payment-gateways/:id', adminController.updatePaymentGateway);
router.patch('/payment-gateways/:id/toggle', adminController.togglePaymentGateway);

export default router;
