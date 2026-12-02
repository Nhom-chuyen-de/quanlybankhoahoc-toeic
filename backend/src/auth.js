import { signToken as signUnifiedToken } from './utils/jwt.js';
import { ROLES } from './constants/roles.js';

export function signToken(user) {
  return signUnifiedToken({
    id: user.id,
    email: user.email,
    vaiTro: user.vai_tro || ROLES.ADMIN,
    hoTen: user.ho_ten || user.name || 'Admin',
  });
}
