const router = require('express').Router();
const db = require('../config/db');
const { authenticate, allowRoles } = require('../middleware/auth');

router.use(authenticate, allowRoles('student'));
router.use(async (req, res, next) => {
  try {
    const [[student]] = await db.query('SELECT must_change_password,is_active FROM students WHERE id=?', [req.user.id]);
    if (!student || !student.is_active) return res.status(403).json({ message: 'This student account is inactive.' });
    next();
  } catch (e) { next(e); }
});

router.get('/dashboard', async (req, res, next) => {
  try {
    const [[student]] = await db.query('SELECT id,student_id,full_name,email,phone,location,must_change_password FROM students WHERE id=?', [req.user.id]);
    const [courses] = await db.query(`SELECT c.id,c.title,c.category,c.description,sc.enrolled_at
      FROM student_courses sc JOIN courses c ON c.id=sc.course_id WHERE sc.student_id=? AND c.is_active=1`, [req.user.id]);
    const [announcements] = await db.query("SELECT id,title,body,created_at FROM announcements WHERE is_published=1 AND audience IN ('students','both') ORDER BY created_at DESC LIMIT 10");
    res.json({ student, courses, announcements });
  } catch (e) { next(e); }
});

module.exports = router;
