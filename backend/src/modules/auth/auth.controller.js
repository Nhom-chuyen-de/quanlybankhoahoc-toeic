import { authService } from './auth.service.js';
import { apiSuccess, apiError } from '../../utils/response.js';

export const authController = {
  async register(req, res) {
    try {
      const result = await authService.register(req.body);
      return apiSuccess(res, result, 'Đăng ký tài khoản thành công', 201);
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async login(req, res) {
    try {
      const result = await authService.login(req.body);
      return apiSuccess(res, result, 'Đăng nhập thành công', 200);
    } catch (error) {
      return apiError(res, error.message, 401);
    }
  },

  async forgotPassword(req, res) {
    try {
      const { email } = req.body;
      const result = await authService.forgotPassword(email);
      return apiSuccess(res, result, 'Đã gửi hướng dẫn khôi phục mật khẩu', 200);
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async confirmReset(req, res) {
    try {
      const { email, token } = req.query;
      const result = await authService.confirmReset({ email, token });
      return apiSuccess(res, result, 'Đã xác nhận yêu cầu đổi mật khẩu từ email', 200);
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async getResetStatus(req, res) {
    try {
      const { email, pollToken } = req.query;
      const result = await authService.getResetStatus(email, pollToken);
      return apiSuccess(res, result, 'Trạng thái xác nhận email', 200);
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async verifyResetOtp(req, res) {
    try {
      const { email, otp } = req.body;
      const result = await authService.verifyResetOtp({ email, otp });
      return apiSuccess(res, result, 'Xác thực mã OTP thành công', 200);
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async resetPassword(req, res) {
    try {
      const { email, token, otp, newPassword } = req.body;
      const result = await authService.resetPassword({ email, token, otp, newPassword });
      return apiSuccess(res, result, 'Đặt lại mật khẩu mới thành công', 200);
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async googleLogin(req, res) {
    try {
      const result = await authService.googleLogin(req.body);
      return apiSuccess(res, result, 'Đăng nhập Google thành công', 200);
    } catch (error) {
      return apiError(res, error.message, 401);
    }
  },

  async getMe(req, res) {
    try {
      const user = await authService.getMe(req.user.id);
      return apiSuccess(res, user, 'Thông tin tài khoản xác thực', 200);
    } catch (error) {
      return apiError(res, error.message, 404);
    }
  },
};
