// Đồng bộ tuyệt đối với Database và Frontend
export const ROLES = {
  ADMIN: 'quan tri vien',
  TEACHER: 'giang vien',
  STUDENT: 'hoc vien',
};

export function normalizeRole(dbRole) {
  if (dbRole) {
    const r = String(dbRole).toLowerCase().trim();
    if (r === 'quan tri vien' || r === 'admin' || r === 'quan_tri_vien') return ROLES.ADMIN;
    if (r === 'giang vien' || r === 'teacher' || r === 'giang_vien') return ROLES.TEACHER;
    if (r === 'hoc vien' || r === 'student' || r === 'hoc_vien') return ROLES.STUDENT;
  }
  return null;
}

export const USER_STATUS = {
  ACTIVE: 'dang hoat dong',
  INACTIVE: 'ngung hoat dong',
  BANNED: 'bi khoa',
  DELETED: 'da xoa',
};

export const ORDER_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
  REFUNDED: 'refunded',
  CANCELLED: 'cancelled',
};
