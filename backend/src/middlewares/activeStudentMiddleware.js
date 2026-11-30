import { sqlQuery } from '../config/sqlServer.js';
import { ROLES, USER_STATUS } from '../constants/roles.js';
import { apiError } from '../utils/response.js';

const STUDENT_ROLE_VALUES = new Set([ROLES.STUDENT, 'student', 'hoc_vien']);

// Check the current database role and status on every student-only API request.
// A previously issued JWT must stop working after an account is disabled or promoted.
export async function activeStudentMiddleware(req, res, next) {
  try {
    const result = await sqlQuery(
      `SELECT TOP 1 vai_tro, trang_thai
       FROM dbo.nguoi_dung
       WHERE id = @userId AND trang_thai <> N'da xoa'`,
      { userId: req.user?.id }
    );
    const account = result.rows[0];

    if (!account) {
      return apiError(res, 'Tài khoản không còn tồn tại hoặc đã bị xóa', 401);
    }
    if (!STUDENT_ROLE_VALUES.has(String(account.vai_tro || '').toLowerCase().trim())) {
      return apiError(res, 'Chỉ học viên mới được sử dụng chức năng này', 403);
    }
    if (String(account.trang_thai || '').toLowerCase().trim() !== USER_STATUS.ACTIVE) {
      return apiError(res, 'Tài khoản học viên đang bị khóa hoặc ngừng hoạt động', 403);
    }

    req.user.vaiTro = ROLES.STUDENT;
    return next();
  } catch (error) {
    return next(error);
  }
}
