const router = require('express').Router();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const db = require('../config/db');

const { authenticate, allowRoles } = require('../middleware/auth');

const {
  sendStudentCredentials,
  sendAdditionalInformationRequest,
  sendAdminEmail
} = require('../utils/mailer');

router.use(authenticate, allowRoles('admin'));

// Helper: safely convert stored documents to an array.
function parseDocuments(value) {
  if (Array.isArray(value)) return value;

  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
}

// =====================================================
// 1. ADMIN DASHBOARD OVERVIEW
// =====================================================

router.get('/overview', async (req, res, next) => {
  try {
    const [[applicationStats]] = await db.query(`
      SELECT
        COUNT(*) AS applications,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending
      FROM applications
    `);

    const [[studentStats]] = await db.query(`
      SELECT COUNT(*) AS students FROM students
    `);

    const [[courseStats]] = await db.query(`
      SELECT COUNT(*) AS courses
      FROM courses
      WHERE is_active = 1
    `);

    res.json({
      applications: Number(applicationStats.applications || 0),
      pending: Number(applicationStats.pending || 0),
      students: Number(studentStats.students || 0),
      courses: Number(courseStats.courses || 0)
    });
  } catch (error) {
    next(error);
  }
});

// =====================================================
// 2. APPLICATIONS: LIST ALL
// =====================================================

router.get('/applications', async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT
        a.id,
        a.reference_code,
        a.full_name,
        a.email,
        a.phone,
        a.department,
        a.location,
        a.status,
        a.admin_note,
        a.created_at,
        c.title AS course_title,
        COALESCE(JSON_LENGTH(a.documents_json), 0) AS document_count,
        CASE
          WHEN s.id IS NULL THEN 0
          ELSE 1
        END AS account_created
      FROM applications a
      LEFT JOIN courses c ON c.id = a.course_id
      LEFT JOIN students s ON s.application_id = a.id
      ORDER BY a.created_at DESC
    `);

    res.json(rows);
  } catch (error) {
    next(error);
  }
});

// =====================================================
// 3. APPLICATION: VIEW DETAILS
// =====================================================

router.get('/applications/:id', async (req, res, next) => {
  try {
    const applicationId = Number(req.params.id);

    if (!Number.isInteger(applicationId) || applicationId < 1) {
      return res.status(400).json({
        message: 'Invalid application ID.'
      });
    }

    const [rows] = await db.query(`
      SELECT
        a.*,
        c.title AS course_title
      FROM applications a
      LEFT JOIN courses c ON c.id = a.course_id
      WHERE a.id = ?
      LIMIT 1
    `, [applicationId]);

    if (!rows.length) {
      return res.status(404).json({
        message: 'Application not found.'
      });
    }

    const application = rows[0];

    application.documents = parseDocuments(
      application.documents_json
    );

    res.json(application);
  } catch (error) {
    next(error);
  }
});

// =====================================================
// 4. APPLICATION: DOWNLOAD DOCUMENT
// =====================================================

router.get('/applications/:id/documents/:index', async (req, res, next) => {
  try {
    const applicationId = Number(req.params.id);
    const documentIndex = Number(req.params.index);

    if (
      !Number.isInteger(applicationId) ||
      applicationId < 1 ||
      !Number.isInteger(documentIndex) ||
      documentIndex < 0
    ) {
      return res.status(400).json({
        message: 'Invalid document request.'
      });
    }

    const [rows] = await db.query(
      'SELECT documents_json FROM applications WHERE id = ?',
      [applicationId]
    );

    if (!rows.length) {
      return res.status(404).json({
        message: 'Registration request not found.'
      });
    }

    const docs = parseDocuments(rows[0].documents_json);
    const doc = docs[documentIndex];

    if (!doc || !doc.storedName) {
      return res.status(404).json({
        message: 'Document not found.'
      });
    }

    const uploadDirectory = path.resolve(
      __dirname,
      '../../private_uploads'
    );

    const filePath = path.resolve(
      uploadDirectory,
      path.basename(doc.storedName)
    );

    if (!filePath.startsWith(uploadDirectory + path.sep)) {
      return res.status(400).json({
        message: 'Invalid document path.'
      });
    }

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        message: 'The uploaded document is missing from the server.'
      });
    }

    return res.download(
      filePath,
      path.basename(doc.originalName || 'student-document')
    );
  } catch (error) {
    next(error);
  }
});

// =====================================================
// 5. APPLICATION: APPROVE, REJECT OR REQUEST INFORMATION
// =====================================================

router.post('/applications/:id/review', async (req, res, next) => {
  try {
    const applicationId = Number(req.params.id);
    const { decision, adminNote } = req.body;

    const allowedDecisions = [
      'approved',
      'rejected',
      'additional_info_required'
    ];

    if (!Number.isInteger(applicationId) || applicationId < 1) {
      return res.status(400).json({
        message: 'Invalid application ID.'
      });
    }

    if (!allowedDecisions.includes(decision)) {
      return res.status(400).json({
        message: 'Invalid application decision.'
      });
    }

    const [rows] = await db.query(
      'SELECT * FROM applications WHERE id = ?',
      [applicationId]
    );

    if (!rows.length) {
      return res.status(404).json({
        message: 'Application not found.'
      });
    }

    const application = rows[0];

    if (application.status === 'account_created') {
      return res.status(400).json({
        message: 'A student account has already been created.'
      });
    }

    await db.query(`
      UPDATE applications
      SET status = ?,
          admin_note = ?,
          reviewed_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [
      decision,
      adminNote || null,
      applicationId
    ]);

    if (decision === 'additional_info_required') {
      await sendAdditionalInformationRequest({
        email: application.email,
        name: application.full_name,
        referenceCode: application.reference_code,
        note: adminNote || ''
      });
    }

    res.json({
      message:
        decision === 'approved'
          ? 'Application approved. You can now create the student account.'
          : decision === 'rejected'
            ? 'Application rejected.'
            : 'Additional information request sent.',
      status: decision
    });
  } catch (error) {
    next(error);
  }
});

// =====================================================
// 6. APPLICATION: CREATE STUDENT ACCOUNT
// =====================================================

router.post('/applications/:id/create-account', async (req, res, next) => {
  let connection;

  try {
    const applicationId = Number(req.params.id);

    if (!Number.isInteger(applicationId) || applicationId < 1) {
      return res.status(400).json({
        message: 'Invalid application ID.'
      });
    }

    const [rows] = await db.query(
      'SELECT * FROM applications WHERE id = ?',
      [applicationId]
    );

    if (!rows.length) {
      return res.status(404).json({
        message: 'Application not found.'
      });
    }

    const application = rows[0];

    if (application.status !== 'approved') {
      return res.status(400).json({
        message: 'You must approve the application before creating an account.'
      });
    }

    const [existing] = await db.query(
      'SELECT id FROM students WHERE application_id = ? OR email = ?',
      [applicationId, application.email]
    );

    if (existing.length) {
      return res.status(409).json({
        message: 'A student account already exists for this application or email.'
      });
    }

    const temporaryPassword = crypto.randomBytes(9).toString('base64url');
    const passwordHash = await bcrypt.hash(temporaryPassword, 12);

    const studentId =
      `VHE-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    connection = await db.getConnection();
    await connection.beginTransaction();

    const [result] = await connection.query(`
      INSERT INTO students (
        student_id,
        application_id,
        full_name,
        email,
        phone,
        location,
        password_hash,
        must_change_password,
        is_active
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, 1, 1)
    `, [
      studentId,
      applicationId,
      application.full_name,
      application.email,
      application.phone,
      application.location,
      passwordHash
    ]);

    await connection.query(`
      UPDATE applications
      SET status = 'account_created',
          account_created_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [applicationId]);

    await connection.commit();

    connection.release();
    connection = null;

    // Email credentials after the account has been saved.
    try {
      await sendStudentCredentials({
        email: application.email,
        name: application.full_name,
        studentId,
        password: temporaryPassword
      });
    } catch (emailError) {
      console.error('Student account created, but email failed:', emailError);

      return res.status(502).json({
        message: 'The student account was created, but the credentials email could not be sent. Check your SMTP settings.',
        studentId,
        email: application.email,
        accountCreated: true
      });
    }

    res.status(201).json({
      message: 'Student account created and login credentials emailed successfully.',
      studentId,
      email: application.email,
      accountCreated: true,
      studentDatabaseId: result.insertId
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Transaction rollback failed:', rollbackError);
      }

      connection.release();
    }

    next(error);
  }
});


// =====================================================
// DIRECT STUDENT CREATION (without an application)
// =====================================================
router.post('/students', async (req, res, next) => {
  try {
    const { fullName, email, phone, location, sendCredentials = true } = req.body;
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!String(fullName || '').trim() || !cleanEmail) return res.status(400).json({ message: 'Student name and email are required.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return res.status(400).json({ message: 'Enter a valid student email address.' });
    const [existing] = await db.query('SELECT id FROM students WHERE LOWER(email)=?', [cleanEmail]);
    if (existing.length) return res.status(409).json({ message: 'A student account already uses this email.' });
    const temporaryPassword = crypto.randomBytes(12).toString('base64url');
    const passwordHash = await bcrypt.hash(temporaryPassword, 12);
    const studentId = `VHE-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const [result] = await db.query(`
      INSERT INTO students (student_id, application_id, full_name, email, phone, location, password_hash, must_change_password, is_active)
      VALUES (?, NULL, ?, ?, ?, ?, ?, 1, 1)
    `, [studentId, String(fullName).trim(), cleanEmail, phone || null, location || null, passwordHash]);
    let emailSent = false, emailWarning = '';
    if (sendCredentials) {
      try {
        await sendStudentCredentials({ email: cleanEmail, name: String(fullName).trim(), studentId, password: temporaryPassword });
        emailSent = true;
      } catch (mailError) {
        console.error('Direct student created; credential email failed:', mailError);
        emailWarning = 'Account created, but the credentials email could not be sent. Configure SMTP and use the resend credentials action.';
      }
    }
    res.status(201).json({
      message: emailSent ? 'Student account created and credentials emailed.' : 'Student account created.',
      studentId, email: cleanEmail, emailSent, emailWarning, studentDatabaseId: result.insertId,
      ...(!emailSent ? { temporaryPassword } : {})
    });
  } catch (error) { next(error); }
});

router.post('/students/:id/resend-credentials', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const [[student]] = await db.query('SELECT id,student_id,full_name,email FROM students WHERE id=?', [id]);
    if (!student) return res.status(404).json({ message: 'Student not found.' });
    const temporaryPassword = crypto.randomBytes(12).toString('base64url');
    const hash = await bcrypt.hash(temporaryPassword, 12);
    await db.query('UPDATE students SET password_hash=?, must_change_password=1 WHERE id=?', [hash, id]);
    try {
      await sendStudentCredentials({ email: student.email, name: student.full_name, studentId: student.student_id, password: temporaryPassword });
    } catch (mailError) {
      console.error('Credential resend failed:', mailError);
      return res.status(502).json({ message: 'A new temporary password was generated, but the email could not be sent. Check SMTP settings and try again.' });
    }
    res.json({ message: `New login credentials emailed to ${student.email}.` });
  } catch (error) { next(error); }
});

router.post('/messages/:id/reply', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { subject, message } = req.body;
    if (!message || !String(message).trim()) return res.status(400).json({ message: 'Email message is required.' });
    const [[recipient]] = await db.query('SELECT name,email FROM contact_messages WHERE id=?', [id]);
    if (!recipient) return res.status(404).json({ message: 'Contact message not found.' });
    await sendAdminEmail({ email: recipient.email, name: recipient.name, subject: String(subject || '').trim(), message: String(message).trim() });
    await db.query('UPDATE contact_messages SET is_read=1 WHERE id=?', [id]);
    res.json({ message: `Email sent successfully to ${recipient.email}.` });
  } catch (error) { next(error); }
});

// =====================================================
// 7. STUDENTS: LIST ALL
// =====================================================

router.get('/students', async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT
        id,
        student_id,
        full_name,
        email,
        phone,
        location,
        must_change_password,
        is_active,
        created_at
      FROM students
      ORDER BY created_at DESC
    `);

    res.json(rows);
  } catch (error) {
    next(error);
  }
});

// =====================================================
// 8. STUDENTS: ACTIVATE OR DEACTIVATE
// =====================================================

router.patch('/students/:id/status', async (req, res, next) => {
  try {
    const studentId = Number(req.params.id);
    const { isActive } = req.body;

    if (
      !Number.isInteger(studentId) ||
      studentId < 1 ||
      typeof isActive !== 'boolean'
    ) {
      return res.status(400).json({
        message: 'Invalid student status request.'
      });
    }

    const [result] = await db.query(
      'UPDATE students SET is_active = ? WHERE id = ?',
      [isActive ? 1 : 0, studentId]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        message: 'Student not found.'
      });
    }

    res.json({
      message: isActive
        ? 'Student account activated.'
        : 'Student account deactivated.'
    });
  } catch (error) {
    next(error);
  }
});

// =====================================================
// 9. COURSES: LIST ALL
// =====================================================

router.get('/courses', async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT *
      FROM courses
      ORDER BY id DESC
    `);

    res.json(rows);
  } catch (error) {
    next(error);
  }
});

// =====================================================
// 10. COURSES: CREATE
// =====================================================

router.post('/courses', async (req, res, next) => {
  try {
    const {
      title,
      category,
      description,
      level,
      duration,
      deliveryMode
    } = req.body;

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({
        message: 'Course title and description are required.'
      });
    }

    const [result] = await db.query(`
      INSERT INTO courses (
        title,
        category,
        description,
        level,
        duration,
        delivery_mode
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `, [
      title.trim(),
      category || 'Learning program',
      description.trim(),
      level || null,
      duration || null,
      deliveryMode || 'Online'
    ]);

    res.status(201).json({
      message: 'Course created successfully.',
      id: result.insertId
    });
  } catch (error) {
    next(error);
  }
});

// =====================================================
// 11. TEAM: LIST ALL
// =====================================================

router.get('/team', async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT *
      FROM team_members
      ORDER BY display_order ASC, id ASC
    `);

    res.json(rows);
  } catch (error) {
    next(error);
  }
});

// =====================================================
// 12. TEAM: CREATE
// =====================================================

router.post('/team', async (req, res, next) => {
  try {
    const {
      name,
      roleTitle,
      biography,
      profileUrl
    } = req.body;

    if (!name?.trim() || !roleTitle?.trim()) {
      return res.status(400).json({
        message: 'Name and role are required.'
      });
    }

    const [result] = await db.query(`
      INSERT INTO team_members (
        name,
        role_title,
        biography,
        profile_url,
        display_order,
        is_published
      )
      VALUES (?, ?, ?, ?, 0, 1)
    `, [
      name.trim(),
      roleTitle.trim(),
      biography || null,
      profileUrl || null
    ]);

    res.status(201).json({
      message: 'Team member added successfully.',
      id: result.insertId
    });
  } catch (error) {
    next(error);
  }
});

// =====================================================
// 13. ANNOUNCEMENTS: LIST ALL
// =====================================================

router.get('/announcements', async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT *
      FROM announcements
      ORDER BY created_at DESC
    `);

    res.json(rows);
  } catch (error) {
    next(error);
  }
});

// =====================================================
// 14. ANNOUNCEMENTS: CREATE
// =====================================================

router.post('/announcements', async (req, res, next) => {
  try {
    const { title, body, audience } = req.body;

    if (!title?.trim() || !body?.trim()) {
      return res.status(400).json({
        message: 'Announcement title and message are required.'
      });
    }

    const allowedAudiences = ['public', 'students', 'both'];

    if (audience && !allowedAudiences.includes(audience)) {
      return res.status(400).json({
        message: 'Invalid announcement audience.'
      });
    }

    const [result] = await db.query(`
      INSERT INTO announcements (
        title,
        body,
        audience,
        is_published
      )
      VALUES (?, ?, ?, 1)
    `, [
      title.trim(),
      body.trim(),
      audience || 'both'
    ]);

    res.status(201).json({
      message: 'Announcement published successfully.',
      id: result.insertId
    });
  } catch (error) {
    next(error);
  }
});

// =====================================================
// 15. CONTACT MESSAGES: LIST ALL
// =====================================================

router.get('/messages', async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT *
      FROM contact_messages
      ORDER BY created_at DESC
    `);

    res.json(rows);
  } catch (error) {
    next(error);
  }
});

// =====================================================
// 16. CONTACT MESSAGES: MARK AS READ
// =====================================================

router.patch('/messages/:id/read', async (req, res, next) => {
  try {
    const messageId = Number(req.params.id);

    if (!Number.isInteger(messageId) || messageId < 1) {
      return res.status(400).json({
        message: 'Invalid message ID.'
      });
    }

    const [result] = await db.query(
      'UPDATE contact_messages SET is_read = 1 WHERE id = ?',
      [messageId]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        message: 'Contact message not found.'
      });
    }

    res.json({
      message: 'Message marked as read.'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;