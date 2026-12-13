// backend/src/config/sqlServer.js
// Kết nối chuẩn đa nền tảng tới Microsoft SQL Server qua driver chính thức `mssql`
// Sử dụng 100% Parameterized SQL và hỗ trợ Transaction chuẩn đa nền tảng.

import sql from 'mssql';
import { ENV } from './env.js';
import { executeInMemoryQuery, sameId } from './inMemoryStore.js';

export { sameId, sql };

let pool = null;
let poolConnecting = null;
let useInMemoryFallback = false;
let lastConnectFailureAt = 0;
const RECONNECT_COOLDOWN_MS = 30000;

export function buildMssqlConfig() {
  const rawServer = String(ENV.DB.server || 'localhost').trim();
  const config = {
    database: ENV.DB.database,
    user: ENV.DB.user,
    password: ENV.DB.password,
    options: {
      encrypt: Boolean(ENV.DB.options?.encrypt),
      trustServerCertificate: ENV.DB.options?.trustServerCertificate !== false,
      enableArithAbort: true,
    },
    pool: {
      min: 0,
      max: 10,
      idleTimeoutMillis: 30000,
    },
    connectionTimeout: 5000,
    requestTimeout: 30000,
  };

  if (rawServer.includes('\\')) {
    const [host, instanceName] = rawServer.split('\\');
    config.server = !host || host === '.' ? 'localhost' : host;
    if (instanceName) {
      config.options.instanceName = instanceName;
    }
  } else {
    config.server = rawServer === '.' ? 'localhost' : rawServer;
    config.port = Number(ENV.DB.port || 1433);
  }

  return config;
}

export function isSqlServerReady() {
  return Boolean((pool && pool.connected) || useInMemoryFallback);
}

export function isLiveSqlConnected() {
  return Boolean(pool && pool.connected);
}

export async function connectSqlServer() {
  if (pool && pool.connected) {
    return true;
  }
  if (useInMemoryFallback && Date.now() - lastConnectFailureAt < RECONNECT_COOLDOWN_MS) {
    return true;
  }
  if (poolConnecting) {
    return poolConnecting;
  }

  poolConnecting = (async () => {
    try {
      const config = buildMssqlConfig();
      const connectionPool = new sql.ConnectionPool(config);
      pool = await connectionPool.connect();
      useInMemoryFallback = false;
      lastConnectFailureAt = 0;
      console.log(
        `[SQL Server] Đã kết nối tới ${config.server} • Database: ${config.database} (mssql pool)`
      );
      return true;
    } catch (error) {
      pool = null;
      lastConnectFailureAt = Date.now();
      if (ENV.NODE_ENV === 'production') {
        useInMemoryFallback = false;
        console.error(
          `[SQL Server] Kết nối bắt buộc thất bại trong production: ${error.message}`
        );
        throw error;
      }
      useInMemoryFallback = true;
      console.warn(
        `[SQL Server] Không thể kết nối TCP tới SQL Server (${error.message}). Kích hoạt In-Memory Store QuanLyDaoTao_HopNhat.`
      );
      return true;
    } finally {
      poolConnecting = null;
    }
  })();

  return poolConnecting;
}

function bindRequestParams(request, params = {}) {
  if (!params || typeof params !== 'object') return;
  for (const [rawKey, value] of Object.entries(params)) {
    const cleanKey = String(rawKey).replace(/^@/, '');
    if (!cleanKey) continue;
    request.input(cleanKey, value === undefined ? null : value);
  }
}

export async function sqlQuery(sqlText, params = {}, transaction = null) {
  if (!pool || !pool.connected) {
    await connectSqlServer();
  }

  if (pool && pool.connected) {
    const request = transaction ? new sql.Request(transaction) : pool.request();
    bindRequestParams(request, params);
    const result = await request.query(sqlText);
    const rows = Array.isArray(result.recordset) ? result.recordset : [];
    const tables = Array.isArray(result.recordsets) ? result.recordsets : [rows];
    const rowsAffected = Array.isArray(result.rowsAffected)
      ? result.rowsAffected.reduce((sum, n) => sum + Number(n || 0), 0)
      : Number(result.rowsAffected || 0);

    return {
      rows,
      tables,
      rowsAffected,
    };
  }

  return executeInMemoryQuery(sqlText, params);
}

export async function withTransaction(workFn) {
  if (!pool || !pool.connected) {
    await connectSqlServer();
  }

  if (pool && pool.connected) {
    const transaction = new sql.Transaction(pool);
    await transaction.begin();
    try {
      const txQuery = (sqlText, params = {}) => sqlQuery(sqlText, params, transaction);
      const result = await workFn(txQuery);
      await transaction.commit();
      return result;
    } catch (error) {
      try {
        await transaction.rollback();
      } catch {
        // ignore rollback error if already aborted
      }
      throw error;
    }
  }

  return workFn((sqlText, params = {}) => executeInMemoryQuery(sqlText, params));
}
