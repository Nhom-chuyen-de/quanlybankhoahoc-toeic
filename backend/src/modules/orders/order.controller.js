import { orderService } from './order.service.js';
import { apiSuccess, apiError } from '../../utils/response.js';

export const orderController = {
  async validateCoupon(req, res) {
    try {
      const { code, amount, courseId, courses } = req.body;
      const result = await orderService.validateCouponForCart({ code, amount, courseId, courses });
      return apiSuccess(res, result, 'Mã giảm giá hợp lệ');
    } catch (error) {
      return apiError(res, error.message, error.status || 400);
    }
  },

  async checkout(req, res) {
    try {
      const result = await orderService.checkout(req.user.id, req.body);
      return apiSuccess(res, result, 'Đặt hàng thành công', 201);
    } catch (error) {
      return apiError(res, error.message, error.status || 400);
    }
  },

  async initQRPayment(req, res) {
    try {
      const result = await orderService.initQRPayment(req.user.id, req.body);
      return apiSuccess(res, result, 'Đã tạo đơn hàng ở trạng thái chờ thanh toán', 201);
    } catch (error) {
      return apiError(res, error.message, error.status || 400);
    }
  },

  async confirmQRPayment(req, res) {
    try {
      const result = await orderService.confirmQRPayment(req.user.id, req.params.orderId);
      return apiSuccess(res, result, 'Xác nhận thanh toán thành công', 200);
    } catch (error) {
      return apiError(res, error.message, error.status || 400);
    }
  },

  async notifyPaid(req, res) {
    try {
      const result = await orderService.notifyOrderPaid(req.user.id, req.params.orderId);
      return apiSuccess(res, result, 'Đã gửi thông báo xác nhận thanh toán tới Quản trị viên', 200);
    } catch (error) {
      return apiError(res, error.message, error.status || 400);
    }
  },

  async getOrderPaymentStatus(req, res) {
    try {
      const sync = String(req.query?.sync || '') === '1' || req.query?.sync === 'true';
      const result = await orderService.getOrderPaymentStatus(req.user.id, req.params.orderId, { sync });
      return apiSuccess(res, result, 'Trạng thái thanh toán đơn hàng', 200);
    } catch (error) {
      return apiError(res, error.message, error.status || 400);
    }
  },

  async handlePaymentWebhook(req, res) {
    try {
      const result = await orderService.processPaymentWebhook({
        headers: req.headers,
        body: req.body,
      });
      return apiSuccess(res, result, 'Đã xử lý webhook thanh toán', 200);
    } catch (error) {
      return apiError(res, error.message, error.status || 400);
    }
  },

  async getMyOrders(req, res) {
    try {
      const orders = await orderService.getMyOrders(req.user.id);
      return apiSuccess(res, orders, 'Lịch sử mua hàng');
    } catch (error) {
      return apiError(res, error.message, error.status || 400);
    }
  },

  async cancelOrder(req, res) {
    try {
      const result = await orderService.cancelOrder(req.user.id, req.params.orderId);
      return apiSuccess(res, result, 'Đã hủy đơn hàng chờ thanh toán');
    } catch (error) {
      return apiError(res, error.message, error.status || 400);
    }
  },

  async requestRefund(req, res) {
    try {
      const result = await orderService.requestRefund(req.user.id, req.params.id, req.body);
      return apiSuccess(res, result, 'Gửi yêu cầu hoàn tiền thành công');
    } catch (error) {
      return apiError(res, error.message, error.status || 400);
    }
  },
};
