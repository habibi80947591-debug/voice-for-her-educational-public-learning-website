require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('../config/db');

(async () => {
  try {
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
      throw new Error('Set ADMIN_NAME, ADMIN_EMAIL, and an ADMIN_PASSWORD of at least 12 characters in .env');
    }
    const [existing] = await db.query('SELECT id FROM admins WHERE email = ?', [ADMIN_EMAIL]);
    if (existing.length) {
      console.log(`Admin already exists: ${ADMIN_EMAIL}`);
    } else {
      const hash = await bcrypt.hash(ADMIN_PASSWORD, 12);
      await db.query('INSERT INTO admins (name,email,password_hash) VALUES (?,?,?)', [ADMIN_NAME, ADMIN_EMAIL, hash]);
      console.log(`Admin created: ${ADMIN_EMAIL}`);
    }
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  } finally {
    await db.end();
  }
})();
