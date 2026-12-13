// CommonJS entry point cho Phusion Passenger (cPanel "Setup Node.js App")
// Tránh lỗi ERR_REQUIRE_ESM khi Passenger gọi require() vào package ESM ("type": "module").
import('./src/server.js').catch((err) => {
  console.error('[cPanel Bootstrap Error] Không thể khởi động src/server.js:', err);
  process.exit(1);
});
