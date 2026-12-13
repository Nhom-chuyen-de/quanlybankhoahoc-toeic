/**
 * @file class.service.js
 * @description Nghiệp vụ quản lý lớp học cho phân hệ Giảng viên (Teacher).
 * Truy vấn 100% từ Microsoft SQL Server thông qua runInTeacherContext.
 */

import sql from 'mssql';
import crypto from 'crypto';
import { runInTeacherContext } from '../teacher.context.js';

/**
 * Lấy danh sách lớp học do giảng viên phụ trách.
 * Hỗ trợ lọc theo từ khóa tên lớp (q), khóa học (khoaHocId), trạng thái (trangThai), phân trang.
 * 
 * @param {string} teacherId - UUID của giảng viên
 * @param {object} options - Bộ lọc và phân trang
 * @returns {Promise<{classes: Array, pagination: object}>}
 */
export async function getTeacherClasses(teacherId, options = {}) {
  const page = Math.max(1, parseInt(options.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(options.limit, 10) || 10));
  const offset = (page - 1) * limit;

  const { q, khoaHocId, trangThai, status } = options;
  const effectiveStatus = trangThai || status;

  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (khoaHocId && typeof khoaHocId === 'string' && khoaHocId.trim() && !uuidRegex.test(khoaHocId.trim())) {
    const err = new Error('Mã khóa học không hợp lệ.');
    err.statusCode = 400;
    err.isSafeMessage = true;
    throw err;
  }

  return runInTeacherContext(teacherId, async (request) => {
    request.input('TeacherId', sql.UniqueIdentifier, teacherId);

    let whereClause = `WHERE lh.giao_vien_id = @TeacherId`;

    if (q && typeof q === 'string' && q.trim()) {
      const escapedQ = q.trim().replace(/\[/g, '[[]').replace(/%/g, '[%]').replace(/_/g, '[_]');
      request.input('SearchQuery', sql.NVarChar(100), `%${escapedQ}%`);
      whereClause += ` AND lh.ten_lop LIKE @SearchQuery`;
    }

    if (khoaHocId && typeof khoaHocId === 'string' && khoaHocId.trim()) {
      request.input('KhoaHocId', sql.UniqueIdentifier, khoaHocId.trim());
      whereClause += ` AND lh.khoa_hoc_id = @KhoaHocId`;
    }

    if (effectiveStatus && typeof effectiveStatus === 'string' && effectiveStatus.trim()) {
      request.input('TrangThai', sql.NVarChar(20), effectiveStatus.trim());
      whereClause += ` AND lh.trang_thai = @TrangThai`;
    }

    // 1. Đếm tổng số lớp
    const countRes = await request.query(`
      SELECT COUNT(*) AS total
      FROM dbo.lop_hoc lh
      ${whereClause};
    `);
    const total = Number(countRes.recordset[0]?.total || 0);

    // 2. Lấy dữ liệu phân trang
    request.input('Offset', sql.Int, offset);
    request.input('Limit', sql.Int, limit);

    const listRes = await request.query(`
      SELECT 
        lh.id,
        lh.ten_lop AS tenLop,
        lh.khoa_hoc_id AS khoaHocId,
        kh.ten_khoa_hoc AS tenKhoaHoc,
        kh.trinh_do AS trinhDoKhoaHoc,
        lh.si_so_toi_da AS siSoToiDa,
        lh.ngay_bat_dau AS ngayBatDau,
        lh.ngay_ket_thuc AS ngayKetThuc,
        lh.trang_thai AS trangThai,
        lh.ngay_tao AS ngayTao,
        lh.ngay_cap_nhat AS ngayCapNhat,
        (SELECT COUNT(*) FROM dbo.ghi_danh gd WHERE gd.lop_hoc_id = lh.id AND gd.trang_thai = N'dang hoc') AS siSoHienTai,
        (SELECT COUNT(*) FROM dbo.lich_hoc lich WHERE lich.lop_hoc_id = lh.id) AS soBuoiHoc,
        (SELECT COUNT(*) FROM dbo.bai_tap bt WHERE bt.lop_hoc_id = lh.id) AS soBaiTap
      FROM dbo.lop_hoc lh
      INNER JOIN dbo.khoa_hoc kh ON lh.khoa_hoc_id = kh.id
      ${whereClause}
      ORDER BY lh.ngay_tao DESC
      OFFSET @Offset ROWS FETCH NEXT @Limit ROWS ONLY;
    `);

    const classes = listRes.recordset.map((item) => ({
      ...item,
      siSoToiDa: Number(item.siSoToiDa || 0),
      siSoHienTai: Number(item.siSoHienTai || 0),
      soBuoiHoc: Number(item.soBuoiHoc || 0),
      soBaiTap: Number(item.soBaiTap || 0),
    }));

    return {
      classes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  });
}

/**
 * Lấy chi tiết lớp học do giảng viên phụ trách.
 * Bảo vệ: Chỉ cho phép giảng viên được phân công lớp truy cập.
 * 
 * @param {string} teacherId - UUID của giảng viên
 * @param {string} classId - UUID của lớp học
 * @returns {Promise<object>}
 */
export async function getTeacherClassDetail(teacherId, classId) {
  if (!classId || typeof classId !== 'string') {
    const err = new Error('Mã lớp học không hợp lệ.');
    err.statusCode = 400;
    err.isSafeMessage = true;
    throw err;
  }

  return runInTeacherContext(teacherId, async (request) => {
    request
      .input('TeacherId', sql.UniqueIdentifier, teacherId)
      .input('ClassId', sql.UniqueIdentifier, classId);

    const detailRes = await request.query(`
      SELECT 
        lh.id,
        lh.ten_lop AS tenLop,
        lh.khoa_hoc_id AS khoaHocId,
        kh.ten_khoa_hoc AS tenKhoaHoc,
        kh.trinh_do AS trinhDoKhoaHoc,
        kh.mo_ta AS moTaKhoaHoc,
        lh.giao_vien_id AS giaoVienId,
        lh.si_so_toi_da AS siSoToiDa,
        lh.ngay_bat_dau AS ngayBatDau,
        lh.ngay_ket_thuc AS ngayKetThuc,
        lh.trang_thai AS trangThai,
        lh.ngay_tao AS ngayTao,
        lh.ngay_cap_nhat AS ngayCapNhat,
        (SELECT COUNT(*) FROM dbo.ghi_danh gd WHERE gd.lop_hoc_id = lh.id AND gd.trang_thai = N'dang hoc') AS siSoHienTai,
        (SELECT COUNT(*) FROM dbo.lich_hoc lich WHERE lich.lop_hoc_id = lh.id) AS soBuoiHoc,
        (SELECT COUNT(*) FROM dbo.bai_tap bt WHERE bt.lop_hoc_id = lh.id) AS soBaiTap
      FROM dbo.lop_hoc lh
      INNER JOIN dbo.khoa_hoc kh ON lh.khoa_hoc_id = kh.id
      WHERE lh.id = @ClassId;
    `);

    const classData = detailRes.recordset[0];
    if (!classData) {
      const err = new Error('Không tìm thấy thông tin lớp học.');
      err.statusCode = 404;
      err.isSafeMessage = true;
      throw err;
    }

    if (String(classData.giaoVienId || "").toLowerCase() !== String(teacherId || "").toLowerCase()) {
      const err = new Error('Bạn không có quyền truy cập lớp học này.');
      err.statusCode = 403;
      err.isSafeMessage = true;
      throw err;
    }

    return {
      ...classData,
      siSoToiDa: Number(classData.siSoToiDa || 0),
      siSoHienTai: Number(classData.siSoHienTai || 0),
      soBuoiHoc: Number(classData.soBuoiHoc || 0),
      soBaiTap: Number(classData.soBaiTap || 0),
    };
  });
}

/**
 * Tạo lớp học mới do giảng viên phụ trách (Lưu trực tiếp vào dbo.lop_hoc).
 */
export async function createClass(teacherId, payload = {}) {
  const tenLop = (payload.ten_lop || payload.tenLop || '').trim();
  const khoaHocId = payload.khoa_hoc_id || payload.khoaHocId || null;
  const rawCapacity = payload.si_so_toi_da ?? payload.siSoToiDa ?? 30;
  const siSoToiDa = Number(rawCapacity);
  const ngayBatDau = String(payload.ngay_bat_dau || payload.ngayBatDau || new Date().toISOString().slice(0, 10)).slice(0, 10);
  const ngayKetThuc = String(payload.ngay_ket_thuc || payload.ngayKetThuc || new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10)).slice(0, 10);

  if (!tenLop || tenLop.length > 100) {
    const err = new Error('Tên lớp học phải từ 1 đến 100 ký tự.');
    err.statusCode = 400;
    err.isSafeMessage = true;
    throw err;
  }

  if (!Number.isInteger(siSoToiDa) || siSoToiDa < 1 || siSoToiDa > 500) {
    const err = new Error('Sĩ số tối đa phải là số nguyên từ 1 đến 500.');
    err.statusCode = 400;
    err.isSafeMessage = true;
    throw err;
  }

  const parsedStart = new Date(ngayBatDau);
  const parsedEnd = new Date(ngayKetThuc);
  if (Number.isNaN(parsedStart.getTime()) || Number.isNaN(parsedEnd.getTime()) || parsedEnd <= parsedStart) {
    const err = new Error('Ngày kết thúc lớp học phải sau ngày bắt đầu.');
    err.statusCode = 400;
    err.isSafeMessage = true;
    throw err;
  }

  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (khoaHocId && !uuidRegex.test(String(khoaHocId).trim())) {
    const err = new Error('Mã khóa học không hợp lệ.');
    err.statusCode = 400;
    err.isSafeMessage = true;
    throw err;
  }

  return runInTeacherContext(teacherId, async (request) => {
    let targetCourseId = khoaHocId ? String(khoaHocId).trim() : null;
    if (targetCourseId) {
      const ownRes = await request
        .input('CheckCourseId', sql.UniqueIdentifier, targetCourseId)
        .input('OwnerTeacherId', sql.UniqueIdentifier, teacherId)
        .query('SELECT TOP 1 id, nguoi_tao_id FROM dbo.khoa_hoc WHERE id = @CheckCourseId;');
      const courseRow = ownRes.recordset[0];
      if (!courseRow) {
        const err = new Error('Không tìm thấy khóa học đã chọn.');
        err.statusCode = 404;
        err.isSafeMessage = true;
        throw err;
      }
      if (String(courseRow.nguoi_tao_id || '').toLowerCase() !== String(teacherId || '').toLowerCase()) {
        const err = new Error('Bạn chỉ được mở lớp cho khóa học do mình phụ trách.');
        err.statusCode = 403;
        err.isSafeMessage = true;
        throw err;
      }
    } else {
      const cRes = await request
        .input('TeacherId', sql.UniqueIdentifier, teacherId)
        .query('SELECT TOP 1 id FROM dbo.khoa_hoc WHERE nguoi_tao_id = @TeacherId ORDER BY ngay_tao DESC;');
      if (!cRes.recordset[0]) {
        const err = new Error('Bạn chưa có khóa học nào. Vui lòng tạo khóa học trước khi tạo lớp.');
        err.statusCode = 400;
        err.isSafeMessage = true;
        throw err;
      }
      targetCourseId = cRes.recordset[0].id;
    }

    const newClassId = crypto.randomUUID();
    request.input('NewClassId', sql.UniqueIdentifier, newClassId);
    request.input('KhoaHocId', sql.UniqueIdentifier, targetCourseId);
    request.input('TenLop', sql.NVarChar(100), tenLop);
    request.input('GiaoVienId', sql.UniqueIdentifier, teacherId);
    request.input('SiSoToiDa', sql.Int, siSoToiDa);
    request.input('NgayBatDau', sql.Date, parsedStart);
    request.input('NgayKetThuc', sql.Date, parsedEnd);

    await request.query(`
      INSERT INTO dbo.lop_hoc (id, khoa_hoc_id, ten_lop, giao_vien_id, si_so_toi_da, ngay_bat_dau, ngay_ket_thuc, trang_thai)
      VALUES (@NewClassId, @KhoaHocId, @TenLop, @GiaoVienId, @SiSoToiDa, @NgayBatDau, @NgayKetThuc, N'dang dien ra');
    `);

    // Tự động ghi danh học viên đang học/đã mua khóa học này vào lớp mới (đúng PK composite lop_hoc_id + hoc_vien_id, giới hạn theo si_so_toi_da)
    await request.query(`
      INSERT INTO dbo.ghi_danh (lop_hoc_id, hoc_vien_id, trang_thai)
      SELECT TOP (@SiSoToiDa) @NewClassId, src.hoc_vien_id, N'dang hoc'
      FROM (
        SELECT DISTINCT dk.ma_hoc_vien AS hoc_vien_id
        FROM dbo.dang_ky_khoa_hoc dk
        INNER JOIN dbo.nguoi_dung nd ON nd.id = dk.ma_hoc_vien
        WHERE dk.ma_khoa_hoc = @KhoaHocId
          AND dk.trang_thai IN (N'dang hoc', N'hoan thanh')
          AND nd.trang_thai = N'dang hoat dong'
          AND nd.vai_tro = N'hoc vien'
      ) AS src
      WHERE NOT EXISTS (
        SELECT 1 FROM dbo.ghi_danh gd
        WHERE gd.lop_hoc_id = @NewClassId AND gd.hoc_vien_id = src.hoc_vien_id
      );
    `);

    const createdRes = await request.query(`
      SELECT id, khoa_hoc_id, ten_lop, giao_vien_id, si_so_toi_da, ngay_bat_dau, ngay_ket_thuc, trang_thai
      FROM dbo.lop_hoc
      WHERE id = @NewClassId;
    `);
    return createdRes.recordset[0];
  });
}
