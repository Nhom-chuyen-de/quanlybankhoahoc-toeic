import { verifyToken } from '../utils/jwt.js';
import { apiError } from '../utils/response.js';
import { sqlQuery } from '../config/sqlServer.js';
import { normalizeRole } from '../constants/roles.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return apiError(res, 'Vui lòng đăng nhập để tiếp tục (Thiếu Token xác thực)', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);
    if (!decoded?.id || !UUID_REGEX.test(String(decoded.id))) {
      return apiError(res, 'Token xác thực không hợp lệ', 401);
    }

    const userRes = await sqlQuery(
      `SELECT TOP 1 id, ho_ten, email, vai_tro, trang_thai
       FROM dbo.nguoi_dung
       WHERE id = @userId AND trang_thai <> N'da xoa'`,
      { userId: decoded.id }
    );
    const dbUser = userRes.rows[0];
    if (!dbUser) {
      return apiError(res, 'Tài khoản không tồn tại hoặc đã bị xóa', 401);
    }

    const accountStatus = String(dbUser.trang_thai || '').toLowerCase().trim();
    if (accountStatus !== 'dang hoat dong') {
      return apiError(res, 'Tài khoản đang bị khóa hoặc ngừng hoạt động', 403);
    }

    const liveRole = normalizeRole(dbUser.vai_tro);
    if (!liveRole) {
      return apiError(res, 'Vai trò tài khoản không hợp lệ', 403);
    }

    req.user = {
      ...decoded,
      id: dbUser.id,
      email: dbUser.email || decoded.email,
      vaiTro: liveRole,
      hoTen: dbUser.ho_ten || decoded.hoTen,
    };
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return apiError(res, 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại', 401);
    }
    return apiError(res, 'Token xác thực không hợp lệ', 401);
  }
}
