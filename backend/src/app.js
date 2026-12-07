import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import { ENV } from './config/env.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { verifyToken } from './utils/jwt.js';
import { ROLES } from './constants/roles.js';

// Import modules
import authRoutes from './modules/auth/auth.routes.js';
import userRoutes from './modules/user/user.routes.js';
import courseRoutes from './modules/courses/course.routes.js';
import learningRoutes from './modules/learning/learning.routes.js';
import examRoutes from './modules/exams/exam.routes.js';
import orderRoutes from './modules/orders/order.routes.js';
import supportRoutes from './modules/support/support.routes.js';
import adminRoutes from './modules/admin/admin.routes.js';
import teacherRoutes from './modules/teacher/teacher.routes.js';
import legacyAdminRoutes from './adminRoutes.js';
import legacyExtendedAdminRoutes from './extendedRoutes.js';

const app = express();

app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// Cấu hình danh sách Origin hợp lệ cho CORS (Tuyệt đối không dùng origin: '*' kết hợp credentials: true)
const configuredOrigins = String(ENV.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([...configuredOrigins, 'http://localhost:5173', 'http://127.0.0.1:5173'])
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const err = new Error('Không được phép truy cập bởi chính sách bảo mật CORS');
      err.status = 403;
      return callback(err);
    },
    credentials: true,
  })
);

const UPLOADS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../uploads');

app.use('/api/v1/teacher/upload', express.json({ limit: '100mb' }), express.raw({ type: 'application/octet-stream', limit: '500mb' }));
app.use(express.json({ limit: '2mb' }));
app.use(
  '/uploads',
  express.static(UPLOADS_DIR, {
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
    },
  })
);
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(morgan('dev'));

// Rate Limiter bảo vệ chống Brute-force và DDoS
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 500,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Quá nhiều yêu cầu từ địa chỉ IP này, vui lòng thử lại sau ít phút.',
  },
});

const authAttemptLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Quá nhiều lần thử xác thực tài khoản, vui lòng thử lại sau 15 phút.',
  },
});

app.use('/api', globalLimiter);
app.use(
  [
    '/api/v1/auth/login',
    '/api/v1/auth/register',
    '/api/v1/auth/google',
    '/api/v1/auth/forgot-password',
    '/api/v1/auth/verify-reset-otp',
    '/api/v1/auth/reset-password',
  ],
  authAttemptLimiter
);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    service: 'TOEIC/IELTS Backend User API',
  });
});

// Mount các Module API phân hệ User / Học viên / Giảng viên / Admin
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/courses', courseRoutes);
app.use('/api/v1/learning', learningRoutes);
app.use('/api/v1/exams', examRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/support', supportRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/teacher', teacherRoutes);

// Mount phân hệ Admin SQL Server đầy đủ (/api/admin/*) dùng chung JWT hợp nhất
const fullAdminRouter = express.Router();
fullAdminRouter.use('/auth/login', authAttemptLimiter);
fullAdminRouter.use((req, res, next) => {
  if (req.path === '/auth/login' && req.method === 'POST') return next();
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập để tiếp tục.',
        error: { code: 'UNAUTHENTICATED', message: 'Vui lòng đăng nhập.' },
      });
    }
    const decoded = verifyToken(token);
    if (decoded?.vaiTro !== ROLES.ADMIN) {
      return res.status(403).json({
        success: false,
        message: 'Chỉ quản trị viên mới có quyền truy cập.',
        error: { code: 'FORBIDDEN', message: 'Chỉ quản trị viên được truy cập.' },
      });
    }
    req.user = {
      ...decoded,
      id: decoded.id,
      name: decoded.hoTen || decoded.name || 'Admin',
      email: decoded.email,
      role: 'admin',
    };
    return next();
  } catch (err) {
    const expired = err?.name === 'TokenExpiredError';
    return res.status(401).json({
      success: false,
      message: expired ? 'Phiên đăng nhập đã hết hạn.' : 'Token xác thực không hợp lệ.',
      error: {
        code: 'INVALID_TOKEN',
        message: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.',
      },
    });
  }
});
fullAdminRouter.use(legacyExtendedAdminRoutes);
fullAdminRouter.use(legacyAdminRoutes);
fullAdminRouter.use((_req, res) =>
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'API Admin không tồn tại.' } })
);
fullAdminRouter.use((error, _req, res, _next) => {
  if (res.headersSent) return;
  if (error.number === 2627 || error.number === 2601) {
    return res.status(409).json({ error: { code: 'DUPLICATE', message: 'Dữ liệu đã tồn tại.' } });
  }
  if (error.number === 547) {
    return res
      .status(409)
      .json({ error: { code: 'RELATION_CONFLICT', message: 'Không thể thực hiện do dữ liệu đang được liên kết.' } });
  }
  if (error.number === 51000) {
    return res
      .status(409)
      .json({ error: { code: 'INVALID_STATE', message: 'Trạng thái nghiệp vụ không cho phép thao tác này.' } });
  }
  const status = error.status || error.statusCode || 500;
  if (status >= 500) console.error('[Admin API Error]', error);
  return res.status(status).json({
    error: {
      code: error.code || 'INTERNAL_ERROR',
      message: status >= 500 ? 'Đã xảy ra lỗi máy chủ.' : error.message,
    },
  });
});
app.use('/api/admin', fullAdminRouter);

// Fallback 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Không tìm thấy tài nguyên: ${req.method} ${req.originalUrl}`,
  });
});

// Global Error Handler
app.use(errorHandler);

export default app;
