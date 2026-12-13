import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const jwtSecret = (process.env.JWT_SECRET || '').trim();
if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error(
    'JWT_SECRET must be configured in environment variables with at least 32 characters.'
  );
}

export const ENV = {
  PORT: Number(process.env.PORT || 5000),
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: jwtSecret,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  DB: {
    server: process.env.DB_SERVER || 'localhost',
    port: parseInt(process.env.DB_PORT || '1433', 10),
    database: process.env.DB_NAME || 'QuanLyDaoTao_HopNhat',
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || '',
    options: {
      encrypt: process.env.DB_ENCRYPT === 'true',
      trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE !== 'false',
      enableArithAbort: true,
    },
  },
  FRONTEND_URL: process.env.FRONTEND_URL || process.env.WEB_ORIGIN || 'http://localhost:5173',
  SMTP: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || '"TOEIC Master Hệ Thống Đào Tạo" <no-reply@toeicmaster.vn>',
  },
  PAYMENT: {
    webhookSecret: (process.env.PAYMENT_WEBHOOK_SECRET || '').trim(),
    sepayEnv: (process.env.SEPAY_ENV || 'sandbox').trim() === 'production' ? 'production' : 'sandbox',
    sepayMerchantId: (process.env.SEPAY_MERCHANT_ID || '').trim(),
    sepaySecretKey: (process.env.SEPAY_SECRET_KEY || '').trim(),
    sepayApiToken: (process.env.SEPAY_API_TOKEN || '').trim(),
    bankCode: (process.env.PAYMENT_BANK_CODE || 'TPB').trim(),
    bankName: (process.env.PAYMENT_BANK_NAME || 'TPBank').trim(),
    accountNumber: (process.env.PAYMENT_ACCOUNT_NUMBER || '00003720908').trim(),
    accountName: (process.env.PAYMENT_ACCOUNT_NAME || 'NGUYEN THANH DAT').trim(),
    staticQrUrl: (process.env.PAYMENT_STATIC_QR_URL || '/tpbank-qr.png').trim(),
    memoPrefix: (process.env.PAYMENT_MEMO_PREFIX || 'TOEIC').trim().toUpperCase(),
    testTransferAmount: Math.max(0, Math.round(Number(process.env.PAYMENT_TEST_AMOUNT || 0))),
  },
};
