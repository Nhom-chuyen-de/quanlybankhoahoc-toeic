// backend/src/config/sqlServer.js
// Kết nối trực tiếp tới Microsoft SQL Server (localhost\SQLEXPRESS - Database: QuanLyDaoTao_HopNhat)
// Giao thức Base64 UTF-8 JSON qua Persistent .NET SqlClient Worker (Bảo toàn 100% tiếng Việt Unicode)

import { spawn } from 'child_process';
import readline from 'readline';

const DEFAULT_CONN_STR =
  process.env.SQLSERVER_CONN_STR ||
  'Server=localhost\\SQLEXPRESS;Database=QuanLyDaoTao_HopNhat;Integrated Security=True;TrustServerCertificate=True;';

let workerProc = null;
let workerReady = false;
let requestSeq = 0;
const pendingRequests = new Map();

const PS_WORKER_SCRIPT = `
$ErrorActionPreference = 'Stop'
$utf8 = [System.Text.Encoding]::UTF8

function Send-Packet($hashtable) {
  $json = $hashtable | ConvertTo-Json -Depth 10 -Compress
  $b64 = [Convert]::ToBase64String($utf8.GetBytes($json))
  [Console]::Out.WriteLine("B64:" + $b64)
  [Console]::Out.Flush()
}

$connStr = '${DEFAULT_CONN_STR.replace(/'/g, "''")}'
$conn = New-Object System.Data.SqlClient.SqlConnection($connStr)

try {
  $conn.Open()
  Send-Packet @{
    type = "READY"
    database = $conn.Database
    server = $conn.DataSource
  }
} catch {
  Send-Packet @{
    type = "INIT_ERROR"
    error = $_.Exception.Message
  }
  exit 1
}

while ($null -ne ($line = [Console]::In.ReadLine())) {
  if ([string]::IsNullOrWhiteSpace($line)) { continue }
  $reqId = 0
  try {
    $reqJson = $utf8.GetString([Convert]::FromBase64String($line.Trim()))
    $req = $reqJson | ConvertFrom-Json
    $reqId = $req.id

    if ($conn.State -ne 'Open') {
      $conn.Open()
    }

    $cmd = $conn.CreateCommand()
    $cmd.CommandText = $req.sql
    $cmd.CommandTimeout = 30

    if ($null -ne $req.params) {
      foreach ($prop in $req.params.PSObject.Properties) {
        $pName = $prop.Name
        if (-not $pName.StartsWith('@')) { $pName = '@' + $pName }
        $pVal = $prop.Value
        if ($null -eq $pVal) {
          [void]$cmd.Parameters.AddWithValue($pName, [DBNull]::Value)
        } else {
          [void]$cmd.Parameters.AddWithValue($pName, $pVal)
        }
      }
    }

    $adapter = New-Object System.Data.SqlClient.SqlDataAdapter($cmd)
    $ds = New-Object System.Data.DataSet
    $rowsAffected = $adapter.Fill($ds)

    $tables = @()
    foreach ($dt in $ds.Tables) {
      $rows = @()
      foreach ($dr in $dt.Rows) {
        $obj = @{}
        foreach ($col in $dt.Columns) {
          $val = $dr[$col]
          if ($val -is [DBNull]) {
            $obj[$col.ColumnName] = $null
          } elseif ($val -is [guid]) {
            $obj[$col.ColumnName] = $val.ToString()
          } elseif ($val -is [datetime]) {
            $obj[$col.ColumnName] = $val.ToString('o')
          } elseif ($val -is [timespan]) {
            $obj[$col.ColumnName] = $val.ToString()
          } else {
            $obj[$col.ColumnName] = $val
          }
        }
        $rows += $obj
      }
      $tables += ,$rows
    }

    $firstTable = @()
    if ($tables.Count -gt 0) {
      $firstTable = $tables[0]
    }

    Send-Packet @{
      id = $reqId
      ok = $true
      rows = $firstTable
      tables = $tables
      rowsAffected = $rowsAffected
    }
  } catch {
    $errMsg = $_.Exception.Message
    if ($null -ne $_.Exception.InnerException) {
      $errMsg = $_.Exception.InnerException.Message
    }
    Send-Packet @{
      id = $reqId
      ok = $false
      error = $errMsg
    }
  }
}
`;

export function isSqlServerReady() {
  return Boolean(workerReady && workerProc);
}

export async function connectSqlServer() {
  if (workerReady && workerProc) return true;

  return new Promise((resolve) => {
    try {
      const encodedCommand = Buffer.from(PS_WORKER_SCRIPT, 'utf16le').toString('base64');
      workerProc = spawn(
        'powershell.exe',
        ['-NoProfile', '-NonInteractive', '-EncodedCommand', encodedCommand],
        {
          stdio: ['pipe', 'pipe', 'pipe'],
          windowsHide: true,
        }
      );

      let initResolved = false;
      const rl = readline.createInterface({
        input: workerProc.stdout,
        terminal: false,
      });

      rl.on('line', (line) => {
        const trimmed = line.trim();
        if (!trimmed.startsWith('B64:')) return;
        try {
          const jsonStr = Buffer.from(trimmed.slice(4), 'base64').toString('utf8');
          const msg = JSON.parse(jsonStr);

          if (msg.type === 'READY') {
            workerReady = true;
            console.log(
              `[SQL Server] Đã kết nối trực tiếp tới ${msg.server} • Database: ${msg.database}`
            );
            if (!initResolved) {
              initResolved = true;
              resolve(true);
            }
            return;
          }

          if (msg.type === 'INIT_ERROR') {
            workerReady = false;
            console.warn('[SQL Server] Không thể kết nối:', msg.error);
            if (!initResolved) {
              initResolved = true;
              resolve(false);
            }
            return;
          }

          if (typeof msg.id === 'number' && pendingRequests.has(msg.id)) {
            const pending = pendingRequests.get(msg.id);
            pendingRequests.delete(msg.id);
            if (msg.ok) {
              pending.resolve({
                rows: Array.isArray(msg.rows) ? msg.rows : msg.rows ? [msg.rows] : [],
                tables: Array.isArray(msg.tables) ? msg.tables : [],
                rowsAffected: msg.rowsAffected || 0,
              });
            } else {
              pending.reject(new Error(msg.error || 'Lỗi truy vấn SQL Server'));
            }
          }
        } catch {
          // ignore malformed packet
        }
      });

      workerProc.on('exit', () => {
        workerReady = false;
        workerProc = null;
        for (const [, req] of pendingRequests) {
          req.reject(new Error('Kết nối SQL Server đã đóng'));
        }
        pendingRequests.clear();
        if (!initResolved) {
          initResolved = true;
          resolve(false);
        }
      });

      setTimeout(() => {
        if (!initResolved) {
          initResolved = true;
          resolve(false);
        }
      }, 8000);
    } catch {
      resolve(false);
    }
  });
}

export async function sqlQuery(sql, params = {}) {
  if (!workerReady || !workerProc) {
    const ok = await connectSqlServer();
    if (!ok) {
      throw new Error('SQL_SERVER_OFFLINE');
    }
  }

  return new Promise((resolve, reject) => {
    requestSeq += 1;
    const id = requestSeq;
    pendingRequests.set(id, { resolve, reject });

    const b64Payload =
      Buffer.from(JSON.stringify({ id, sql, params }), 'utf8').toString('base64') + '\n';

    workerProc.stdin.write(b64Payload, 'utf8', (err) => {
      if (err) {
        pendingRequests.delete(id);
        reject(err);
      }
    });
  });
}
