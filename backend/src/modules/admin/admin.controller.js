// backend/src/modules/admin/admin.controller.js
import { adminService } from './admin.service.js';
import { apiSuccess } from '../../utils/response.js';

export const adminController = {
  async getDashboard(req, res, next) {
    try {
      const data = await adminService.getDashboardStats();
      return apiSuccess(res, data, 'Lấy dữ liệu Dashboard quản trị thành công');
    } catch (error) {
      next(error);
    }
  },

  async getUsers(req, res, next) {
    try {
      const { role, status, search, page, limit } = req.query;
      const data = await adminService.getUsers({ role, status, search, page, limit });
      return apiSuccess(res, data, 'Lấy danh sách người dùng thành công');
    } catch (error) {
      next(error);
    }
  },

  async createUser(req, res, next) {
    try {
      const newUser = await adminService.createUser(req.body);
      return apiSuccess(res, newUser, 'Tạo người dùng thành công', 201);
    } catch (error) {
      next(error);
    }
  },

  async updateUserStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const updatedUser = await adminService.updateUserStatus(id, status);
      return apiSuccess(res, updatedUser, 'Cập nhật trạng thái người dùng thành công');
    } catch (error) {
      next(error);
    }
  },

  async getCourses(req, res, next) {
    try {
      const courses = await adminService.getCourses(req.query);
      return apiSuccess(res, courses, 'Lấy danh sách khóa học thành công');
    } catch (error) {
      next(error);
    }
  },

  async getOrders(req, res, next) {
    try {
      const orders = await adminService.getOrders();
      return apiSuccess(res, orders, 'Lấy danh sách đơn hàng thành công');
    } catch (error) {
      next(error);
    }
  },

  async getOrderById(req, res, next) {
    try {
      const order = await adminService.getOrderById(req.params.id);
      return apiSuccess(res, order, 'Lấy chi tiết đơn hàng thành công');
    } catch (error) {
      next(error);
    }
  },

  async createInvoice(req, res, next) {
    try {
      const invoice = await adminService.createInvoice(req.params.id, req.user.id);
      return apiSuccess(res, invoice, 'Xuất hóa đơn điện tử thành công', 201);
    } catch (error) {
      next(error);
    }
  },

  async getPayments(req, res, next) {
    try {
      const payments = await adminService.getPayments();
      return apiSuccess(res, payments, 'Lấy danh sách giao dịch thanh toán thành công');
    } catch (error) {
      next(error);
    }
  },

  async manualConfirmPayment(req, res, next) {
    try {
      const result = await adminService.manualConfirmPayment(req.params.id, req.user.id);
      return apiSuccess(res, result, 'Xác nhận thanh toán thủ công và kích hoạt khóa học thành công');
    } catch (error) {
      next(error);
    }
  },

  async getPaymentGateways(req, res, next) {
    try {
      const gateways = await adminService.getPaymentGateways();
      return apiSuccess(res, gateways, 'Lấy danh sách cổng thanh toán thành công');
    } catch (error) {
      next(error);
    }
  },

  async createPaymentGateway(req, res, next) {
    try {
      const gateway = await adminService.createPaymentGateway(req.body);
      return apiSuccess(res, gateway, 'Thêm cổng thanh toán thành công', 201);
    } catch (error) {
      next(error);
    }
  },

  async updatePaymentGateway(req, res, next) {
    try {
      const gateway = await adminService.updatePaymentGateway(req.params.id, req.body);
      return apiSuccess(res, gateway, 'Cập nhật cổng thanh toán thành công');
    } catch (error) {
      next(error);
    }
  },

  async togglePaymentGateway(req, res, next) {
    try {
      const gateway = await adminService.togglePaymentGateway(req.params.id);
      return apiSuccess(res, gateway, 'Đổi trạng thái cổng thanh toán thành công');
    } catch (error) {
      next(error);
    }
  },

  async getUserScores(req, res, next) {
    try {
      const data = await adminService.getUserScoreStats();
      return apiSuccess(res, data, 'Lấy thống kê điểm người dùng thành công');
    } catch (error) {
      next(error);
    }
  },

  async getModeration(req, res, next) {
    try {
      const data = await adminService.getModerationItems();
      return apiSuccess(res, data, 'Lấy danh sách kiểm duyệt thành công');
    } catch (error) {
      next(error);
    }
  },

  async approveModeration(req, res, next) {
    try {
      const data = await adminService.approveModerationItem(req.params.id, req.user.id);
      return apiSuccess(res, data, 'Đã phê duyệt nội dung thành công');
    } catch (error) {
      next(error);
    }
  },

  async rejectModeration(req, res, next) {
    try {
      const data = await adminService.rejectModerationItem(req.params.id, req.body?.reason, req.user.id);
      return apiSuccess(res, data, 'Đã từ chối nội dung');
    } catch (error) {
      next(error);
    }
  },

  async getClasses(req, res, next) {
    try {
      const data = await adminService.getClasses();
      return apiSuccess(res, data, 'Lấy danh sách lớp học thành công');
    } catch (error) {
      next(error);
    }
  },

  async createClass(req, res, next) {
    try {
      const data = await adminService.createClass(req.body);
      return apiSuccess(res, data, 'Tạo lớp học thành công', 201);
    } catch (error) {
      next(error);
    }
  },

  async getClassById(req, res, next) {
    try {
      const data = await adminService.getClassById(req.params.id);
      return apiSuccess(res, data, 'Lấy chi tiết lớp học thành công');
    } catch (error) {
      next(error);
    }
  },

  async updateClass(req, res, next) {
    try {
      const data = await adminService.updateClass(req.params.id, req.body);
      return apiSuccess(res, data, 'Cập nhật lớp học thành công');
    } catch (error) {
      next(error);
    }
  },

  async deleteClass(req, res, next) {
    try {
      await adminService.deleteClass(req.params.id);
      return res.status(204).end();
    } catch (error) {
      next(error);
    }
  },

  async updateClassStatus(req, res, next) {
    try {
      const data = await adminService.updateClassStatus(req.params.id, req.body?.status);
      return apiSuccess(res, data, 'Cập nhật trạng thái lớp học thành công');
    } catch (error) {
      next(error);
    }
  },

  async addStudentToClass(req, res, next) {
    try {
      const data = await adminService.addStudentToClass(req.params.id, req.body);
      return apiSuccess(res, data, 'Thêm học viên vào lớp thành công', 201);
    } catch (error) {
      next(error);
    }
  },

  async updateStudentInClass(req, res, next) {
    try {
      const data = await adminService.updateStudentInClass(req.params.id, req.params.studentId, req.body?.status);
      return apiSuccess(res, data, 'Cập nhật trạng thái học viên trong lớp thành công');
    } catch (error) {
      next(error);
    }
  },
};
