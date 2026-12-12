import { Router } from 'express';
import { orderController } from './order.controller.js';
import { authMiddleware } from '../../middlewares/authMiddleware.js';
import { activeStudentMiddleware } from '../../middlewares/activeStudentMiddleware.js';

const router = Router();

// Webhook nhận biến động số dư từ dịch vụ trung gian (SePay / Casso) - xác thực bằng PAYMENT_WEBHOOK_SECRET
router.post('/webhook/payment', orderController.handlePaymentWebhook);
router.post('/webhook/sepay', orderController.handlePaymentWebhook);

router.use(authMiddleware, activeStudentMiddleware);

router.post('/coupons/validate', orderController.validateCoupon);
router.post('/validate-coupon', orderController.validateCoupon);
router.post('/checkout', orderController.checkout);
router.post('/qr-init', orderController.initQRPayment);
router.get('/:orderId/status', orderController.getOrderPaymentStatus);
router.post('/:orderId/notify-paid', orderController.notifyPaid);
router.post('/:orderId/qr-confirm', orderController.confirmQRPayment);
router.post('/:orderId/cancel', orderController.cancelOrder);
router.get('/my-orders', orderController.getMyOrders);
router.post('/:id/refund', orderController.requestRefund);

export default router;
