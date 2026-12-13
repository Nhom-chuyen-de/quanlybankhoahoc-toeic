// backend/src/utils/mailer.js
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { ENV } from '../config/env.js';

let cachedEtherealAccount = null;

async function getTransporter() {
  if (ENV.SMTP.user && ENV.SMTP.pass) {
    return {
      mode: 'smtp',
      senderEmail: ENV.SMTP.user,
      transporter: nodemailer.createTransport({
        service: ENV.SMTP.host.includes('gmail') ? 'gmail' : undefined,
        host: ENV.SMTP.host,
        port: ENV.SMTP.port,
        secure: ENV.SMTP.secure || ENV.SMTP.port === 465,
        auth: {
          user: ENV.SMTP.user,
          pass: ENV.SMTP.pass,
        },
      }),
    };
  }

  if (ENV.NODE_ENV === 'production') {
    throw new Error('SMTP credentials are required in production.');
  }

  if (!cachedEtherealAccount) {
    cachedEtherealAccount = await nodemailer.createTestAccount();
  }

  return {
    mode: 'ethereal_preview',
    senderEmail: cachedEtherealAccount.user,
    transporter: nodemailer.createTransport({
      host: cachedEtherealAccount.smtp.host,
      port: cachedEtherealAccount.smtp.port,
      secure: cachedEtherealAccount.smtp.secure,
      auth: {
        user: cachedEtherealAccount.user,
        pass: cachedEtherealAccount.pass,
      },
    }),
  };
}

function buildResetPasswordHtml({ fullName, email, resetUrl, otpCode, expiresInMinutes = 15 }) {
  return `
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Xác nhận đặt lại mật khẩu tài khoản TOEIC Master</title>
</head>
<body style="margin:0;padding:0;background-color:#f8fafc;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
    Thông báo bảo mật tài khoản TOEIC Master: Xác nhận yêu cầu đặt lại mật khẩu của bạn.
  </div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:540px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
          <tr>
            <td style="background:#4f46e5;padding:24px 32px;color:#ffffff;">
              <div style="font-size:12px;font-weight:600;color:#e0e7ff;margin-bottom:4px;">
                TOEIC Master • Thông báo bảo mật tài khoản
              </div>
              <h1 style="margin:0;font-size:20px;font-weight:700;">
                Xác nhận yêu cầu đổi mật khẩu
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px;">
              <p style="margin:0 0 14px;font-size:15px;line-height:1.6;">
                Xin chào <strong>${fullName || email}</strong>,
              </p>
              <p style="margin:0 0 22px;font-size:14px;line-height:1.6;color:#334155;">
                Hệ thống vừa nhận được yêu cầu đặt lại mật khẩu cho tài khoản <strong>${email}</strong> tại TOEIC Master. Vui lòng nhấn vào nút bên dưới để mở trang thiết lập mật khẩu mới (hiệu lực trong ${expiresInMinutes} phút):
              </p>
              <div style="text-align:center;margin:0 0 24px;">
                <a href="${resetUrl}" target="_blank" style="display:inline-block;background-color:#4f46e5;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:13px 26px;border-radius:10px;">
                  Xác nhận đổi mật khẩu
                </a>
              </div>
              ${otpCode ? `<div style="margin:0 0 20px;padding:14px 16px;border-radius:10px;background:#f1f5f9;border:1px solid #cbd5e1;text-align:center;"><div style="font-size:12px;color:#475569;margin-bottom:4px;">Hoặc nhập mã xác thực OTP 6 chữ số:</div><div style="font-size:24px;font-weight:700;letter-spacing:6px;color:#1e293b;">${otpCode}</div></div>` : ''}
              <p style="margin:0 0 12px;font-size:12px;line-height:1.6;color:#64748b;">
                Hoặc mở đường dẫn trực tiếp trên trình duyệt:<br/>
                <a href="${resetUrl}" style="color:#4f46e5;word-break:break-all;">${resetUrl}</a>
              </p>
              <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0;" />
              <p style="margin:0;font-size:12px;line-height:1.5;color:#94a3b8;">
                Đây là email thông báo bảo mật tự động theo yêu cầu từ tài khoản của bạn. Nếu bạn không thực hiện thao tác này, vui lòng bỏ qua thông báo.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

export async function sendPasswordResetEmail({ to, fullName, resetUrl, otpCode, expiresInMinutes = 15 }) {
  const html = buildResetPasswordHtml({
    fullName,
    email: to,
    resetUrl,
    otpCode,
    expiresInMinutes,
  });

  try {
    const { mode, senderEmail, transporter } = await getTransporter();

    // Đảm bảo địa chỉ From trùng khớp 100% với tài khoản SMTP xác thực (SPF/DKIM/DMARC Pass)
    // để Gmail/Outlook đưa thẳng vào Hộp thư đến chính (Primary Inbox) và bật thông báo đẩy, không bị vào Thư rác (Spam)
    const alignedFrom = senderEmail
      ? `"TOEIC Master" <${senderEmail}>`
      : ENV.SMTP.from;

    const info = await transporter.sendMail({
      from: alignedFrom,
      replyTo: senderEmail || to,
      to,
      priority: 'high',
      subject: `Xác nhận yêu cầu đặt lại mật khẩu tài khoản TOEIC Master`,
      text: `Xin chào ${fullName || to},\n\nHệ thống TOEIC Master vừa nhận được yêu cầu đặt lại mật khẩu cho tài khoản ${to}.\nVui lòng mở liên kết sau để xác nhận và đổi mật khẩu mới trên website (hiệu lực ${expiresInMinutes} phút):\n${resetUrl}${otpCode ? `\n\nHoặc sử dụng mã OTP: ${otpCode}` : ''}\n\nTrân trọng,\nTOEIC Master`,
      html,
      headers: {
        'X-Priority': '1 (Highest)',
        'X-MSMail-Priority': 'High',
        Importance: 'High',
        'X-Entity-Ref-ID': crypto.randomUUID(),
      },
    });

    const previewUrl = mode === 'ethereal_preview' ? nodemailer.getTestMessageUrl(info) : null;
    if (previewUrl) {
      console.log(`[Email Khôi Phục] Đã gửi thư tới ${to} | Xem thư tại: ${previewUrl}`);
      console.log(`[Email Khôi Phục] Liên kết xác nhận đổi mật khẩu: ${resetUrl}`);
    }

    return {
      delivered: true,
      mode,
      messageId: info.messageId,
      previewUrl: previewUrl || null,
    };
  } catch (err) {
    if (ENV.NODE_ENV === 'production') {
      console.error('[Mailer] Email delivery failed in production:', err.message);
      throw new Error('Không thể gửi email khôi phục. Vui lòng thử lại sau.');
    }
    console.warn('[Mailer] Fallback:', err.message);
    return {
      delivered: false,
      mode: 'dev_fallback',
      messageId: null,
      previewUrl: null,
    };
  }
}
