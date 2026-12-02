import sql from 'mssql';
import { ENV } from './config/env.js';

let poolPromise;

export function getPool() {
  if (!poolPromise) {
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
      pool: { min: 0, max: 10, idleTimeoutMillis: 30000 },
      connectionTimeout: 15000,
      requestTimeout: 30000,
    };

    if (rawServer.includes('\\')) {
      const [host, instance] = rawServer.split('\\');
      config.server = !host || host === '.' ? 'localhost' : host;
      if (instance) config.options.instanceName = instance;
    } else {
      config.server = rawServer === '.' ? 'localhost' : rawServer;
      config.port = Number(ENV.DB.port || 1433);
    }

    const pool = new sql.ConnectionPool(config);
    poolPromise = pool.connect().catch((error) => {
      poolPromise = undefined;
      console.error('[Admin DB Connection Error]:', error.message || error);
      throw error;
    });
  }
  return poolPromise;
}

export { sql };
