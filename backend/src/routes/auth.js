const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { authenticate } = require('../middleware/auth');

function sign(user) {
  return jwt.sign({ id: user.id, role: user.role, name: user.name, identifier: user.identifier }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '8h' });
}

router.post('/admin/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const [rows] = await db.query('SELECT id,name,email,password_hash FROM admins WHERE email=?', [email || '']);
    if (!rows.length || !(await bcrypt.compare(password || '', rows[0].password_hash))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    const user = { id: rows[0].id, name: rows[0].name, role: 'admin', identifier: rows[0].email };
    res.json({ token: sign(user), user });
  } catch (e) { next(e); }
});

router.post('/student/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const [rows] = await db.query('SELECT id,student_id,full_name,email,password_hash,must_change_password,is_active FROM students WHERE LOWER(email)=LOWER(?) LIMIT 1', [String(email || '').trim()]);
    if (!rows.length || !rows[0].is_active || !(await bcrypt.compare(password || '', rows[0].password_hash))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    const user = { id: rows[0].id, name: rows[0].full_name, role: 'student', identifier: rows[0].student_id, mustChangePassword: !!rows[0].must_change_password };
    res.json({ token: sign(user), user });
  } catch (e) { next(e); }
});

router.get('/me', authenticate, async (req, res, next) => {
  try {
    if (req.user.role === 'admin') {
      const [rows] = await db.query('SELECT id,name,email FROM admins WHERE id=?', [req.user.id]);
      if (!rows.length) return res.status(404).json({ message: 'Account not found.' });
      return res.json({ ...rows[0], role: 'admin' });
    }
    const [rows] = await db.query('SELECT id,student_id,full_name,email,phone,location,must_change_password FROM students WHERE id=? AND is_active=1', [req.user.id]);
    if (!rows.length) return res.status(404).json({ message: 'Student account not found.' });
    res.json({ ...rows[0], role: 'student' });
  } catch (e) { next(e); }
});

router.post('/change-password', authenticate, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!newPassword || newPassword.length < 10) return res.status(400).json({ message: 'New password must contain at least 10 characters.' });
    const table = req.user.role === 'admin' ? 'admins' : 'students';
    const [rows] = await db.query(`SELECT id,password_hash FROM ${table} WHERE id=?`, [req.user.id]);
    if (!rows.length || !(await bcrypt.compare(currentPassword || '', rows[0].password_hash))) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }
    const hash = await bcrypt.hash(newPassword, 12);
    if (req.user.role === 'student') {
      await db.query('UPDATE students SET password_hash=?,must_change_password=0 WHERE id=?', [hash, req.user.id]);
    } else {
      await db.query('UPDATE admins SET password_hash=? WHERE id=?', [hash, req.user.id]);
    }
    res.json({ message: 'Password updated successfully.' });
  } catch (e) { next(e); }
});

module.exports = router;
