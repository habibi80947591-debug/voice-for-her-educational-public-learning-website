const nodemailer = require('nodemailer');

function transporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) throw new Error('Email is not configured. Set SMTP_HOST, SMTP_USER, and SMTP_PASS before creating student accounts.');
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: String(SMTP_SECURE || 'false') === 'true',
    auth: { user: SMTP_USER, pass: SMTP_PASS }
  });
}

async function sendStudentCredentials({ email, name, studentId, password }) {
  const mailer = transporter();
  await mailer.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: email,
    subject: 'Your Voice for Her Education student account',
    text: `Dear ${name},\n\nYour registration has been approved and your student portal account has been created.\n\nStudent ID: ${studentId}\nInitial password: ${password}\n\nSign in at: ${process.env.STUDENT_PORTAL_URL || process.env.CLIENT_URL || 'http://localhost:5173'}/student-login\n\nFor your security, you must change this initial password immediately after your first login. Never share your password.\n\nVoice for Her Education`,
    html: `<p>Dear ${escapeHtml(name)},</p><p>Your registration has been approved and your student portal account has been created.</p><p><b>Student ID:</b> ${escapeHtml(studentId)}<br><b>Initial password:</b> ${escapeHtml(password)}</p><p><a href="${escapeHtml((process.env.STUDENT_PORTAL_URL || process.env.CLIENT_URL || 'http://localhost:5173') + '/student-login')}">Open the Student Portal</a></p><p>For your security, you must change this initial password immediately after your first login. Never share your password.</p><p>Voice for Her Education</p>`
  });
}
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
async function sendAdditionalInformationRequest({ email, name, referenceCode, note }) {
  const mailer = transporter();
  await mailer.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: email,
    subject: 'Additional information needed for your registration',
    text: `Dear ${name},\n\nThe Voice for Her Education team needs additional information to continue reviewing your registration (${referenceCode}).\n\nAdministrator message: ${note || 'Please contact the team to confirm the additional information required.'}\n\nPlease reply to this email for assistance.`,
    html: `<p>Dear ${escapeHtml(name)},</p><p>The Voice for Her Education team needs additional information to continue reviewing your registration (<b>${escapeHtml(referenceCode)}</b>).</p><p><b>Administrator message:</b> ${escapeHtml(note || 'Please contact the team to confirm the additional information required.')}</p><p>Please reply to this email for assistance.</p>`
  });
}
async function sendAdminEmail({ email, name, subject, message }) {
  const mailer = transporter();
  await mailer.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: email,
    replyTo: process.env.SMTP_USER,
    subject: subject || 'Message from Voice for Her Education',
    text: `Dear ${name || 'there'},\n\n${message}\n\nVoice for Her Education`,
    html: `<p>Dear ${escapeHtml(name || 'there')},</p><p>${escapeHtml(message).replace(/\n/g, '<br>')}</p><p>Voice for Her Education</p>`
  });
}

module.exports = { sendStudentCredentials, sendAdditionalInformationRequest, sendAdminEmail };
