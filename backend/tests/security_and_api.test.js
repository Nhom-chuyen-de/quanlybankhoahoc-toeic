import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import app from '../src/app.js';
import { ENV } from '../src/config/env.js';
import { normalizeRole, authService } from '../src/modules/auth/auth.service.js';
import { ROLES } from '../src/constants/roles.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(backendRoot, '..');

let server;
let baseUrl;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

// ============================================================================
// 1. KIỂM TRA CÁC LỖI TRONG BẢNG ĐÁNH GIÁ CỦA NHÁNH features/be_user
// ============================================================================

test('1. [Security 🔴] normalizeRole tuyệt đối không tự gán quyền Admin/Teacher cho email chứa chữ "admin" hoặc "teacher"', () => {
  assert.notEqual(normalizeRole(null, 'admin@toeic.vn'), ROLES.ADMIN);
  assert.notEqual(normalizeRole(undefined, 'super_admin_2026@gmail.com'), ROLES.ADMIN);
  assert.notEqual(normalizeRole('', 'teacher_vip@gmail.com'), ROLES.TEACHER);
  assert.equal(normalizeRole(null, 'admin@toeic.vn'), null);
  assert.equal(normalizeRole('unknown_role', 'giangvien_admin@toeic.vn'), null);
  assert.equal(normalizeRole('hoc vien', 'admin@gmail.com'), ROLES.STUDENT);
  assert.equal(normalizeRole('quan tri vien', 'user@gmail.com'), ROLES.ADMIN);
  assert.equal(normalizeRole('giang vien', 'user@gmail.com'), ROLES.TEACHER);
});

test('2. [Security 🔴] googleLogin bắt buộc xác thực accessToken với Google, tuyệt đối không tin email từ client', async () => {
  // Trường hợp 1: Thiếu accessToken, client gửi kèm email admin
  await assert.rejects(
    () => authService.googleLogin({ email: 'admin@toeic.vn', name: 'Fake Admin' }),
    /Thiếu mã xác thực Google OAuth/
  );

  const missingTokenRes = await fetch(`${baseUrl}/api/v1/auth/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@toeic.vn', name: 'Fake Admin' }),
  });
  assert.equal(missingTokenRes.status, 401);
  const missingTokenBody = await missingTokenRes.json();
  assert.equal(missingTokenBody.success, false);

  // Trường hợp 2: Có truyền accessToken giả mạo kèm email admin -> không được fallback sang email của client
  const fakeTokenRes = await fetch(`${baseUrl}/api/v1/auth/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@toeic.vn',
      name: 'Fake Admin',
      accessToken: 'invalid_forged_google_access_token_123456',
    }),
  });
  assert.equal(fakeTokenRes.status, 401);
  const fakeTokenBody = await fakeTokenRes.json();
  assert.equal(fakeTokenBody.success, false);
});

test('3. [Architecture & Security] sqlServer.js dùng driver mssql chuẩn, không spawn powershell.exe hay cố định SQLEXPRESS', () => {
  const sqlServerCode = fs.readFileSync(
    path.join(backendRoot, 'src/config/sqlServer.js'),
    'utf8'
  );
  assert.ok(!sqlServerCode.includes('child_process'), 'Không được import child_process');
  assert.ok(!sqlServerCode.includes('powershell'), 'Không được spawn powershell.exe');
  assert.ok(!sqlServerCode.includes('SQLEXPRESS'), 'Không được hardcode SQLEXPRESS');
  assert.ok(sqlServerCode.includes("import sql from 'mssql'"), 'Phải dùng driver mssql chính thức');
  assert.ok(sqlServerCode.includes('sql.ConnectionPool'), 'Phải dùng ConnectionPool chuẩn');
  assert.ok(sqlServerCode.includes('sql.Transaction'), 'Phải hỗ trợ Transaction chuẩn');
  assert.ok(sqlServerCode.includes('request.input'), 'Phải bind tham số Parameterized SQL 100%');
});

test('4. [Security & Config] Không hardcode JWT_SECRET trong env.js/.env.example và đồng bộ Port 5000', () => {
  const envJsCode = fs.readFileSync(path.join(backendRoot, 'src/config/env.js'), 'utf8');
  const envExampleCode = fs.readFileSync(path.join(backendRoot, '.env.example'), 'utf8');
  const apiClientCode = fs.readFileSync(path.join(repoRoot, 'src/services/apiClient.js'), 'utf8');

  assert.ok(
    !envJsCode.includes('toeic_master_super_secret_jwt_key_2026_!@#'),
    'env.js không được hardcode fallback JWT_SECRET'
  );
  assert.ok(
    !envExampleCode.includes('toeic_master_super_secret_jwt_key_2026_!@#'),
    '.env.example không được chứa khóa JWT_SECRET thật'
  );
  assert.ok(ENV.JWT_SECRET && ENV.JWT_SECRET.length >= 32, 'JWT_SECRET phải >= 32 ký tự');

  // Kiểm tra đồng bộ Port 5000
  assert.equal(ENV.PORT, 5000, 'ENV.PORT phải là 5000');
  assert.ok(envExampleCode.includes('PORT=5000'), '.env.example phải để PORT=5000');
  assert.ok(
    apiClientCode.includes('http://localhost:5000/api/v1'),
    'Frontend apiClient.js phải đồng bộ cổng 5000'
  );
});

test('5. [Security] CORS chuẩn (không dùng origin: "*" + credentials: true), có Helmet & Rate-Limit', async () => {
  // Origin hợp lệ (http://localhost:5173)
  const validRes = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: 'http://localhost:5173' },
  });
  assert.equal(validRes.status, 200);
  assert.equal(validRes.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  assert.equal(validRes.headers.get('access-control-allow-credentials'), 'true');
  assert.equal(validRes.headers.get('x-powered-by'), null);
  assert.equal(validRes.headers.get('x-content-type-options'), 'nosniff');
  assert.ok(validRes.headers.get('ratelimit-limit'), 'Phải có header Rate-Limit');

  // Origin lạ không nằm trong allowlist phải bị từ chối
  const evilRes = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: 'https://malicious-attacker-site.com' },
  });
  assert.equal(evilRes.status, 403);
});

test('6. [Frontend Quality] LoginForm dùng useToastContext() và không còn hàm alert() trong Store/Portal', () => {
  const loginFormCode = fs.readFileSync(
    path.join(repoRoot, 'src/pages/auth/components/LoginForm.jsx'),
    'utf8'
  );
  const storePageCode = fs.readFileSync(
    path.join(repoRoot, 'src/pages/store/CourseStorePage.jsx'),
    'utf8'
  );
  const portalPageCode = fs.readFileSync(
    path.join(repoRoot, 'src/pages/portal/UserPortalPage.jsx'),
    'utf8'
  );

  assert.ok(
    loginFormCode.includes('useToastContext'),
    'LoginForm phải sử dụng useToastContext() để hiển thị toast'
  );
  assert.ok(!loginFormCode.includes('useToast('), 'LoginForm không được gọi trực tiếp useToast()');
  assert.ok(!storePageCode.includes('alert('), 'CourseStorePage không được dùng alert()');
  assert.ok(!portalPageCode.includes('alert('), 'UserPortalPage không được dùng alert()');
});

// ============================================================================
// 2. KIỂM TRA TOÀN DIỆN HỆ THỐNG BACKEND USER (HỌC VIÊN)
// ============================================================================

test('7. [Auth Module] Đăng ký học viên mới (kể cả email có chữ admin/teacher), Đăng nhập & Lấy thông tin /auth/me', async () => {
  const testEmail = `hocvien_admin_test_${Date.now()}@toeic.vn`;
  const testPassword = 'Password123!';

  // 7.1. Đăng ký tài khoản
  const regRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      hoTen: 'Nguyễn Văn Học Viên',
      email: testEmail,
      soDienThoai: '0987654321',
      matKhau: testPassword,
      dongYDieuKhoan: true,
    }),
  });
  assert.equal(regRes.status, 201);
  const regBody = await regRes.json();
  assert.equal(regBody.success, true);
  assert.equal(regBody.data.user.vaiTro, ROLES.STUDENT);
  assert.ok(regBody.data.token);

  // 7.2. Chặn đăng ký trùng email
  const dupRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      hoTen: 'Người Dùng Trùng',
      email: testEmail,
      soDienThoai: '0987654321',
      matKhau: testPassword,
      dongYDieuKhoan: true,
    }),
  });
  assert.equal(dupRes.status, 400);

  // 7.3. Đăng nhập với mật khẩu sai -> 401
  const wrongLoginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: testEmail, password: 'WrongPassword!' }),
  });
  assert.equal(wrongLoginRes.status, 401);

  // 7.4. Đăng nhập đúng -> 200
  const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: testEmail, password: testPassword }),
  });
  assert.equal(loginRes.status, 200);
  const loginBody = await loginRes.json();
  assert.equal(loginBody.success, true);
  assert.equal(loginBody.data.user.email, testEmail);
  assert.equal(loginBody.data.user.vaiTro, ROLES.STUDENT);

  // 7.5. Lấy thông tin phiên hiện tại (/api/v1/auth/me)
  const meRes = await fetch(`${baseUrl}/api/v1/auth/me`, {
    headers: { Authorization: `Bearer ${loginBody.data.token}` },
  });
  assert.equal(meRes.status, 200);
  const meBody = await meRes.json();
  assert.equal(meBody.data.email, testEmail);
  assert.equal(meBody.data.vaiTro, ROLES.STUDENT);
});

test('8. [Password Recovery] Chặn resetPassword trái phép và kiểm tra bảo mật pollToken', async () => {
  // Chặn đặt lại mật khẩu khi không có phiên yêu cầu hợp lệ
  const unauthReset = await fetch(`${baseUrl}/api/v1/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'student@toeic.vn',
      token: 'fake_reset_token',
      newPassword: 'NewPassword123',
    }),
  });
  assert.equal(unauthReset.status, 400);

  // Chặn lấy trạng thái reset-status nếu không có pollToken hợp lệ
  const statusNoPoll = await fetch(
    `${baseUrl}/api/v1/auth/reset-status?email=${encodeURIComponent('student@toeic.vn')}`
  );
  assert.equal(statusNoPoll.status, 200);
  const statusBody = await statusNoPoll.json();
  assert.equal(statusBody.data.confirmed, false);
  assert.equal(statusBody.data.token, undefined);
});

test('9. [User Profile & Password] Xem hồ sơ, cập nhật thông tin cá nhân và đổi mật khẩu (PUT & POST)', async () => {
  const email = `profile_student_${Date.now()}@toeic.vn`;
  const regRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      hoTen: 'Học Viên Hồ Sơ',
      email,
      soDienThoai: '0911222333',
      matKhau: 'OldPass123',
      dongYDieuKhoan: true,
    }),
  });
  const { token } = (await regRes.json()).data;

  // 9.1. Xem hồ sơ
  const getProfRes = await fetch(`${baseUrl}/api/v1/users/profile`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(getProfRes.status, 200);

  // 9.2. Cập nhật hồ sơ
  const updateProfRes = await fetch(`${baseUrl}/api/v1/users/profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      hoTen: 'Học Viên Đã Cập Nhật',
      soDienThoai: '0999888777',
    }),
  });
  assert.equal(updateProfRes.status, 200);
  const updateProfBody = await updateProfRes.json();
  assert.equal(updateProfBody.data.hoTen, 'Học Viên Đã Cập Nhật');
  assert.equal(updateProfBody.data.soDienThoai, '0999888777');

  // 9.3. Đổi mật khẩu qua phương thức PUT (khớp với studentService.js)
  const changePwdRes = await fetch(`${baseUrl}/api/v1/users/change-password`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      currentPassword: 'OldPass123',
      newPassword: 'NewPass456',
    }),
  });
  assert.equal(changePwdRes.status, 200);

  // 9.4. Đăng nhập lại bằng mật khẩu mới
  const reloginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'NewPass456' }),
  });
  assert.equal(reloginRes.status, 200);
});

test('10. [Courses, Learning, Exams, Orders, Support & RBAC] Luồng nghiệp vụ Học viên đầu-cuối', async () => {
  // Đăng nhập học viên mẫu
  const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'student@toeic.vn', password: '123456' }),
  });
  assert.equal(loginRes.status, 200);
  const { token } = (await loginRes.json()).data;
  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  // 10.1. Danh sách khóa học & chi tiết khóa học (kiểm tra cả UUID chữ hoa và chữ thường)
  const coursesRes = await fetch(`${baseUrl}/api/v1/courses`);
  assert.equal(coursesRes.status, 200);
  const courses = (await coursesRes.json()).data;
  assert.ok(courses.length >= 3);

  const upperId = String(courses[0].id).toUpperCase();
  const detailUpperRes = await fetch(`${baseUrl}/api/v1/courses/${upperId}`);
  assert.equal(detailUpperRes.status, 200);
  const detailUpperBody = await detailUpperRes.json();
  assert.equal(detailUpperBody.success, true);

  // 10.2. Cổng học tập (Portal Overview, Khóa học của tôi, Bài giảng, Hoàn thành bài học, Lịch học, Điểm danh)
  const overviewRes = await fetch(`${baseUrl}/api/v1/learning/portal-overview`, {
    headers: authHeaders,
  });
  assert.equal(overviewRes.status, 200);
  const overview = (await overviewRes.json()).data;
  assert.ok(overview.enrolledCourses.length > 0);
  assert.ok(overview.curriculumChapters.length > 0);

  const firstCourseId = overview.enrolledCourses[0].id;
  const allCourseLessons = overview.curriculumChapters
    .filter((ch) => String(ch.courseId).toLowerCase() === String(firstCourseId).toLowerCase())
    .flatMap((ch) => ch.lessons);
  const firstLessonId = allCourseLessons[0].id;

  const lessonDetailRes = await fetch(
    `${baseUrl}/api/v1/learning/courses/${firstCourseId}/lessons/${String(firstLessonId).toUpperCase()}`,
    { headers: authHeaders }
  );
  assert.equal(lessonDetailRes.status, 200);

  // Hoàn thành toàn bộ bài học trong khóa học để đủ điều kiện đánh giá khóa học
  for (const lesson of allCourseLessons) {
    const completeRes = await fetch(
      `${baseUrl}/api/v1/learning/courses/${firstCourseId}/lessons/${lesson.id}/complete`,
      { method: 'POST', headers: authHeaders }
    );
    assert.equal(completeRes.status, 200);
  }

  const classesRes = await fetch(`${baseUrl}/api/v1/learning/my-classes`, { headers: authHeaders });
  assert.equal(classesRes.status, 200);

  const schedulesRes = await fetch(`${baseUrl}/api/v1/learning/schedules`, { headers: authHeaders });
  assert.equal(schedulesRes.status, 200);

  // 10.3. Làm bài thi Quiz (không lộ đáp án về client) & Xem lịch sử điểm
  const quizId = '99991111-1111-4111-8111-111111111111';
  const quizRes = await fetch(`${baseUrl}/api/v1/exams/quizzes/${quizId}`, { headers: authHeaders });
  assert.equal(quizRes.status, 200);
  const quizData = (await quizRes.json()).data;
  assert.ok(Array.isArray(quizData.questions) && quizData.questions.length === 2);
  // Đảm bảo không lộ trường la_dap_an_dung về phía trình duyệt
  for (const q of quizData.questions) {
    for (const choice of q.choices) {
      assert.equal(choice.la_dap_an_dung, undefined);
    }
  }

  const answersPayload = {};
  for (const q of quizData.questions) {
    answersPayload[q.id] = q.choices[0].id;
  }

  const submitQuizRes = await fetch(`${baseUrl}/api/v1/exams/quizzes/${quizId}/submit`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ answers: answersPayload }),
  });
  assert.equal(submitQuizRes.status, 200);
  const submitQuizBody = await submitQuizRes.json();
  assert.equal(submitQuizBody.data.submission.diem_so, 100);

  const scoresRes = await fetch(`${baseUrl}/api/v1/exams/my-scores`, { headers: authHeaders });
  assert.equal(scoresRes.status, 200);
  const scoresBody = await scoresRes.json();
  assert.ok(scoresBody.data.length > 0);

  // 10.4. Mã giảm giá, Thanh toán đơn hàng (Transaction) & Lịch sử đơn hàng
  const couponRes = await fetch(`${baseUrl}/api/v1/orders/validate-coupon`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ code: 'TOEICMASTER2026', amount: 2490000 }),
  });
  assert.equal(couponRes.status, 200);
  const couponData = (await couponRes.json()).data;
  assert.equal(couponData.discountAmount, 300000);
  assert.equal(couponData.finalAmount, 2190000);

  const checkoutRes = await fetch(`${baseUrl}/api/v1/orders/checkout`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      courseId: courses[1].id,
      couponCode: 'TOEICMASTER2026',
      paymentMethod: 'VNPAY',
    }),
  });
  assert.equal(checkoutRes.status, 201);

  const myOrdersRes = await fetch(`${baseUrl}/api/v1/orders/my-orders`, { headers: authHeaders });
  assert.equal(myOrdersRes.status, 200);
  const myOrders = (await myOrdersRes.json()).data;
  assert.ok(myOrders.length >= 2);

  // 10.5. Thông báo, Phiếu hỗ trợ, Chứng chỉ & Đánh giá khóa học
  const notifsRes = await fetch(`${baseUrl}/api/v1/support/notifications`, {
    headers: authHeaders,
  });
  assert.equal(notifsRes.status, 200);
  const notifs = (await notifsRes.json()).data;
  if (notifs.length > 0) {
    const readRes = await fetch(`${baseUrl}/api/v1/support/notifications/${notifs[0].id}/read`, {
      method: 'PATCH',
      headers: authHeaders,
    });
    assert.equal(readRes.status, 200);
  }

  const ticketRes = await fetch(`${baseUrl}/api/v1/support/tickets`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      subject: 'Hỗ trợ kích hoạt tài liệu ETS',
      message: 'Nhờ trung tâm gửi giúp em bộ đề PDF kèm audio.',
      requestType: 'Hỗ trợ tài khoản & khóa học',
    }),
  });
  assert.equal(ticketRes.status, 201);

  const myTicketsRes = await fetch(`${baseUrl}/api/v1/support/my-tickets`, {
    headers: authHeaders,
  });
  assert.equal(myTicketsRes.status, 200);
  assert.ok((await myTicketsRes.json()).data.length >= 1);

  const certsRes = await fetch(`${baseUrl}/api/v1/support/my-certificates`, {
    headers: authHeaders,
  });
  assert.equal(certsRes.status, 200);

  const reviewRes = await fetch(`${baseUrl}/api/v1/support/courses/${firstCourseId}/reviews`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      rating: 5,
      comment: 'Khóa học rất thực chiến, giảng viên hỗ trợ nhiệt tình!',
    }),
  });
  assert.equal(reviewRes.status, 201);

  // 10.6. RBAC: Học viên bị chặn truy cập API của Admin và Teacher (403 Forbidden)
  const adminBlocked = await fetch(`${baseUrl}/api/v1/admin/dashboard`, { headers: authHeaders });
  assert.equal(adminBlocked.status, 403);

  const teacherBlocked = await fetch(`${baseUrl}/api/v1/teacher/dashboard`, {
    headers: authHeaders,
  });
  assert.equal(teacherBlocked.status, 403);
});

test('11. [Orders & ErrorHandler] Kiểm tra hạn dùng coupon, trạng thái cho thanh toan và ẩn lỗi 500 ở production', async () => {
  const { errorHandler } = await import('../src/middlewares/errorHandler.js');
  const { store } = await import('../src/config/inMemoryStore.js');

  // 11.1. Đơn hàng tạo ra trong store có trạng thái chuẩn SQL Server 'cho thanh toan'
  const createdOrders = store.don_hang.filter((d) => d.trang_thai === 'cho thanh toan');
  assert.ok(createdOrders.length >= 1, 'Đơn hàng mới tạo phải mang trạng thái cho thanh toan');

  // 11.2. Coupon hết hạn không được áp dụng
  store.ma_giam_gia.push({
    ma_giam_gia: '99990000-0000-4000-8000-000000000099',
    ma_code: 'EXPIRED2020',
    loai_giam: 'tien mat',
    gia_tri_giam: 100000,
    ngay_bat_dau: new Date('2020-01-01T00:00:00Z').toISOString(),
    ngay_ket_thuc: new Date('2020-12-31T23:59:59Z').toISOString(),
    kich_hoat: 1,
    so_luong_toi_da: 100,
    so_luot_da_dung: 0,
  });

  const { orderService } = await import('../src/modules/orders/order.service.js');
  await assert.rejects(
    () => orderService.validateCoupon('EXPIRED2020', 1000000),
    /không tồn tại hoặc đã hết hạn/
  );

  // 11.3. errorHandler ẩn chi tiết lỗi 500 khi không ở development
  const prevEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  let capturedPayload = null;
  let capturedStatus = null;
  const mockRes = {
    status(code) {
      capturedStatus = code;
      return this;
    },
    json(body) {
      capturedPayload = body;
      return this;
    },
  };
  errorHandler(new Error('SQL Server secret table dbo.nguoi_dung error'), {}, mockRes, () => {});
  process.env.NODE_ENV = prevEnv;

  assert.equal(capturedStatus, 500);
  assert.equal(capturedPayload.message, 'Lỗi máy chủ nội bộ');
  assert.equal(capturedPayload.errors, null);
});

test('12. [Admin Payments Integration] Học viên checkout -> Admin xem giao dịch -> Xác nhận thủ công kích hoạt khóa học -> Xuất hóa đơn', async () => {
  const { store } = await import('../src/config/inMemoryStore.js');

  // 12.1. Đăng nhập tài khoản Admin mặc định trong store
  const adminLoginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@toeic.vn', password: '123456' }),
  });
  assert.equal(adminLoginRes.status, 200);
  const adminToken = (await adminLoginRes.json()).data.token;
  const adminHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${adminToken}`,
  };

  // 12.2. Học viên mới đăng ký và checkout khóa học -> tự tạo bản ghi thanh_toan cho xu ly
  const buyerEmail = `buyer_${Date.now()}@toeic.vn`;
  const regRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      hoTen: 'Nguyễn Thanh Toán',
      email: buyerEmail,
      soDienThoai: '0909123456',
      matKhau: 'BuyerPass123!',
      dongYDieuKhoan: true,
    }),
  });
  assert.equal(regRes.status, 201);
  const buyerData = (await regRes.json()).data;

  const checkoutRes = await fetch(`${baseUrl}/api/v1/orders/checkout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${buyerData.token}`,
    },
    body: JSON.stringify({
      courseId: 'BBBB1111-1111-4111-8111-111111111111',
      paymentMethod: 'BANK',
    }),
  });
  assert.equal(checkoutRes.status, 201);
  const orderId = (await checkoutRes.json()).data.orderId;

  // 12.3. Admin kiểm tra danh sách đơn hàng & thanh toán
  const ordersRes = await fetch(`${baseUrl}/api/v1/admin/orders`, { headers: adminHeaders });
  assert.equal(ordersRes.status, 200);
  const ordersList = (await ordersRes.json()).data;
  const targetOrder = ordersList.find((o) => o.id.toLowerCase() === orderId.toLowerCase());
  assert.ok(targetOrder, 'Admin phải nhìn thấy đơn hàng vừa tạo');
  assert.equal(targetOrder.status, 'pending');

  const paymentsRes = await fetch(`${baseUrl}/api/v1/admin/payments`, { headers: adminHeaders });
  assert.equal(paymentsRes.status, 200);
  const paymentsList = (await paymentsRes.json()).data;
  const pendingPayment = paymentsList.find(
    (p) => p.orderId.toLowerCase() === orderId.toLowerCase() && p.status === 'pending'
  );
  assert.ok(pendingPayment, 'Admin phải nhìn thấy giao dịch chờ xác nhận');

  // 12.4. Admin xác nhận thanh toán thủ công -> đơn thành paid, học viên được ghi danh khóa học
  const confirmRes = await fetch(`${baseUrl}/api/v1/admin/payments/${pendingPayment.id}/manual-confirm`, {
    method: 'POST',
    headers: adminHeaders,
  });
  assert.equal(confirmRes.status, 200);
  assert.equal((await confirmRes.json()).data.status, 'success');

  const enrolled = store.dang_ky_khoa_hoc.some(
    (dk) =>
      dk.ma_hoc_vien.toLowerCase() === buyerData.user.id.toLowerCase() &&
      dk.ma_khoa_hoc.toLowerCase() === 'bbbb1111-1111-4111-8111-111111111111' &&
      dk.trang_thai === 'dang hoc'
  );
  assert.ok(enrolled, 'Học viên phải tự động được ghi danh sau khi Admin xác nhận thanh toán');

  // 12.5. Admin xuất hóa đơn cho đơn đã thanh toán
  const invoiceRes = await fetch(`${baseUrl}/api/v1/admin/orders/${orderId}/invoice`, {
    method: 'POST',
    headers: adminHeaders,
  });
  assert.equal(invoiceRes.status, 201);
  const invoiceData = (await invoiceRes.json()).data;
  assert.ok(invoiceData.invoiceNumber.startsWith('INV-'));

  // 12.6. Admin quản lý cổng thanh toán
  const gatewaysRes = await fetch(`${baseUrl}/api/v1/admin/payment-gateways`, { headers: adminHeaders });
  assert.equal(gatewaysRes.status, 200);
  const gateways = (await gatewaysRes.json()).data;
  assert.ok(gateways.length >= 2);
});

test('13. [Upload Security] Chặn upload file nguy hiểm (.html/.svg/.js) để chống Stored XSS', async () => {
  const { signToken } = await import('../src/utils/jwt.js');
  const teacherToken = signToken({
    id: '22222222-2222-4222-8222-222222222222',
    email: 'teacher@toeic.vn',
    vaiTro: 'giang vien',
    hoTen: 'Giảng Viên Test',
  });

  const xssUploadRes = await fetch(`${baseUrl}/api/v1/teacher/upload`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${teacherToken}`,
    },
    body: JSON.stringify({
      fileName: 'xss.html',
      base64Data: Buffer.from('<script>alert(1)</script>').toString('base64'),
    }),
  });
  assert.equal(xssUploadRes.status, 400);
  const body = await xssUploadRes.json();
  assert.equal(body.success, false);
});
