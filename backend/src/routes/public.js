const router = require('express').Router();
const db = require('../config/db');
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');

// --------------------------------------------------
// UPLOAD DIRECTORY
// --------------------------------------------------

const uploadDirectory = path.resolve(
  __dirname,
  '../../private_uploads'
);

// Create the folder automatically if it does not exist.
fs.mkdirSync(uploadDirectory, { recursive: true });

// --------------------------------------------------
// DOCUMENT UPLOAD CONFIGURATION
// --------------------------------------------------

const allowedExtensions = new Set([
  '.pdf',
  '.png',
  '.jpg',
  '.jpeg',
  '.doc',
  '.docx'
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDirectory);
  },

  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    cb(
      null,
      `${crypto.randomUUID()}${extension}`
    );
  }
});

const upload = multer({
  storage,

  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 5
  },

  fileFilter: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (!allowedExtensions.has(extension)) {
      return cb(
        new Error('Only PDF, JPG, PNG, DOC, and DOCX documents are accepted.')
      );
    }

    cb(null, true);
  }
});

// --------------------------------------------------
// PUBLIC COURSES
// --------------------------------------------------

router.get('/courses', async (_req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT
        id,
        title,
        category,
        description,
        level,
        duration,
        delivery_mode
      FROM courses
      WHERE is_active = 1
      ORDER BY id
    `);

    res.json(rows);
  } catch (error) {
    next(error);
  }
});

// --------------------------------------------------
// PUBLIC TEAM MEMBERS
// --------------------------------------------------

router.get('/team', async (_req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT
        id,
        name,
        role_title,
        biography,
        profile_url
      FROM team_members
      WHERE is_published = 1
      ORDER BY display_order, id
    `);

    res.json(rows);
  } catch (error) {
    next(error);
  }
});

// --------------------------------------------------
// PUBLIC ANNOUNCEMENTS
// --------------------------------------------------

router.get('/announcements', async (_req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT
        id,
        title,
        body,
        created_at
      FROM announcements
      WHERE is_published = 1
      AND audience IN ('public', 'both')
      ORDER BY created_at DESC
      LIMIT 10
    `);

    res.json(rows);
  } catch (error) {
    next(error);
  }
});

// --------------------------------------------------
// STUDENT APPLICATION REGISTRATION
// --------------------------------------------------

router.post(
  '/applications',
  upload.array('documents', 5),
  async (req, res, next) => {
    try {
      const {
        fullName,
        email,
        phone,
        dateOfBirth,
        department,
        location,
        ageRange,
        courseId,
        englishLevel,
        learningGoals,
        availability
      } = req.body;

      // Required field validation
      if (
        !fullName?.trim() ||
        !email?.trim() ||
        !phone?.trim() ||
        !dateOfBirth ||
        !department?.trim()
      ) {
        return res.status(400).json({
          message: 'Full name, email, phone number, date of birth, and department are required.'
        });
      }

      // Email validation
      const cleanEmail = email.trim().toLowerCase();

      if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
        return res.status(400).json({
          message: 'Enter a valid email address.'
        });
      }

      // At least one document is required
      if (!req.files || req.files.length < 1) {
        return res.status(400).json({
          message: 'Please upload at least one educational document.'
        });
      }

      // Validate course ID if provided
      let selectedCourseId = null;

      if (courseId) {
        selectedCourseId = Number(courseId);

        if (!Number.isInteger(selectedCourseId) || selectedCourseId < 1) {
          return res.status(400).json({
            message: 'Invalid course selection.'
          });
        }

        const [courses] = await db.query(
          'SELECT id FROM courses WHERE id=? AND is_active=1',
          [selectedCourseId]
        );

        if (!courses.length) {
          return res.status(400).json({
            message: 'The selected course is unavailable.'
          });
        }
      }

      // Generate unique application reference
      const referenceCode =
        `VHE-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;

      // Store uploaded document information
      const documents = req.files.map(file => ({
        originalName: path.basename(file.originalname),
        storedName: file.filename,
        mimeType: file.mimetype,
        size: file.size
      }));

      // Save application in MySQL
      const [result] = await db.query(
        `
        INSERT INTO applications (
          reference_code,
          full_name,
          email,
          phone,
          date_of_birth,
          department,
          documents_json,
          location,
          age_range,
          course_id,
          english_level,
          learning_goals,
          availability
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          referenceCode,
          fullName.trim(),
          cleanEmail,
          phone.trim(),
          dateOfBirth,
          department.trim(),
          JSON.stringify(documents),
          location?.trim() || null,
          ageRange || null,
          selectedCourseId,
          englishLevel || null,
          learningGoals?.trim() || null,
          availability || null
        ]
      );

      return res.status(201).json({
        message: 'Your registration has been submitted successfully. Your application is pending administrator approval. You cannot access the Student Portal until an administrator creates your account.',
        referenceCode,
        applicationId: result.insertId,
        status: 'pending'
      });

    } catch (error) {
      // If database insertion fails, remove newly uploaded files.
      if (req.files && req.files.length) {
        for (const file of req.files) {
          try {
            if (fs.existsSync(file.path)) {
              fs.unlinkSync(file.path);
            }
          } catch (cleanupError) {
            console.error('Could not remove uploaded file:', cleanupError.message);
          }
        }
      }

      next(error);
    }
  }
);

// --------------------------------------------------
// CONTACT FORM
// --------------------------------------------------

router.post('/contact', async (req, res, next) => {
  try {
    const {
      name,
      email,
      subject,
      message
    } = req.body;

    if (
      !name?.trim() ||
      !email?.trim() ||
      !message?.trim()
    ) {
      return res.status(400).json({
        message: 'Name, email, and message are required.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      return res.status(400).json({
        message: 'Enter a valid email address.'
      });
    }

    await db.query(
      `
      INSERT INTO contact_messages (
        name,
        email,
        subject,
        message
      )
      VALUES (?, ?, ?, ?)
      `,
      [
        name.trim(),
        cleanEmail,
        subject?.trim() || null,
        message.trim()
      ]
    );

    return res.status(201).json({
      message: 'Thank you. Your message has been sent.'
    });

  } catch (error) {
    next(error);
  }
});

// --------------------------------------------------
// EXPORT ROUTER
// --------------------------------------------------

module.exports = router;