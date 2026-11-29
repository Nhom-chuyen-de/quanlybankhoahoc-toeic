// backend/src/config/prisma.js
import { PrismaClient } from '@prisma/client';
import { connectSqlServer, isSqlServerReady } from './sqlServer.js';

const globalForPrisma = globalThis;

let prismaInstance = null;
let prismaConnected = false;

try {
  prismaInstance =
    globalForPrisma.prisma ||
    new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['warn'] : ['error'],
    });
  if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prismaInstance;
} catch {
  prismaInstance = null;
}

export const prisma = prismaInstance;

export function isPrismaReady() {
  return Boolean(prismaConnected && prismaInstance);
}

export function isDatabaseConnected() {
  return isSqlServerReady() || isPrismaReady();
}

export async function connectPrisma() {
  // Ưu tiên kết nối trực tiếp tới Microsoft SQL Server (localhost\SQLEXPRESS - QuanLyDaoTao_HopNhat)
  const sqlOk = await connectSqlServer();
  if (sqlOk) {
    return true;
  }

  if (!prismaInstance) {
    prismaConnected = false;
    return false;
  }
  try {
    await prismaInstance.$connect();
    prismaConnected = true;
    console.log('[Prisma ORM] Đã kết nối thành công tới Microsoft SQL Server (QuanLyDaoTao_HopNhat)!');
    return true;
  } catch {
    prismaConnected = false;
    console.warn('[Database] Chưa kết nối được SQL Server — sử dụng In-Memory Store.');
    return false;
  }
}

export default prisma;
