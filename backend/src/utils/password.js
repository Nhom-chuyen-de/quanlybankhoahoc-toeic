import crypto from 'crypto';
import bcrypt from 'bcryptjs';

export async function hashPassword(plainPassword) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(String(plainPassword), salt);
}

export async function comparePassword(plainPassword, hashedPassword) {
  if (!plainPassword || !hashedPassword) return false;
  const plain = String(plainPassword);
  const hash = String(hashedPassword);

  // 1. Nếu là mã băm bcrypt ($2a$, $2b$, $2y$)
  if (hash.startsWith('$2a$') || hash.startsWith('$2b$') || hash.startsWith('$2y$')) {
    return bcrypt.compare(plain, hash);
  }

  // 2. Nếu là mã băm SHA-256 hex từ dữ liệu mẫu SQL Server (QuanLyDaoTao_HopNhat.sql)
  const sha256Hex = crypto.createHash('sha256').update(plain, 'utf8').digest('hex');
  if (/^[a-f0-9]{64}$/i.test(hash) && sha256Hex.toLowerCase() === hash.toLowerCase()) {
    return true;
  }

  return false;
}
