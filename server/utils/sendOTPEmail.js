import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
})

export const sendOTPEmail = async (email, otp, type = 'verify') => {
  const isReset = type === 'reset'

  const subject = isReset
    ? 'Nexora — Reset Your Password'
    : 'Nexora — Verify Your Email'

  const heading = isReset ? 'Reset Your Password' : 'Verify Your Email'
  const subtext = isReset
    ? 'Use the OTP below to reset your password. It expires in 10 minutes.'
    : 'Use the OTP below to verify your email. It expires in 10 minutes.'

  await transporter.sendMail({
    from: `"Nexora" <${process.env.MAIL_USER}>`,
    to: email,
    subject,
    html: `
      <div style="font-family:sans-serif;background:#0F0F1A;color:#fff;padding:40px;border-radius:16px;max-width:480px;margin:auto">
        <h1 style="color:#A78BFA;text-align:center;margin-bottom:4px">Nexora ✨</h1>
        <p style="text-align:center;color:#ccc;margin-top:0">Where your community comes alive</p>
        <div style="background:#1E1B2E;border-radius:12px;padding:30px;margin-top:24px;text-align:center">
          <h2 style="color:#fff;font-size:18px;margin-bottom:8px">${heading}</h2>
          <p style="color:#ccc;font-size:14px;margin-bottom:20px">${subtext}</p>
          <div style="background:#2D2B3D;border-radius:12px;padding:20px;display:inline-block">
            <h2 style="color:#A78BFA;font-size:42px;letter-spacing:12px;margin:0">${otp}</h2>
          </div>
          <p style="color:#888;font-size:12px;margin-top:16px">This OTP expires in 10 minutes</p>
        </div>
        <p style="text-align:center;color:#555;font-size:12px;margin-top:24px">
          If you didn't request this, please ignore this email.
        </p>
      </div>
    `,
  })
}