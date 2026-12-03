CREATE DATABASE IF NOT EXISTS voice_for_her_education
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE voice_for_her_education;

CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin') NOT NULL DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  category VARCHAR(100) NOT NULL DEFAULT 'Learning program',
  description TEXT NOT NULL,
  level VARCHAR(100) DEFAULT NULL,
  duration VARCHAR(100) DEFAULT NULL,
  delivery_mode VARCHAR(80) DEFAULT 'Online',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reference_code VARCHAR(32) NOT NULL UNIQUE,
  full_name VARCHAR(160) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(60) DEFAULT NULL,
  date_of_birth DATE DEFAULT NULL,
  department VARCHAR(160) DEFAULT NULL,
  documents_json JSON DEFAULT NULL,
  location VARCHAR(160) DEFAULT NULL,
  age_range VARCHAR(40) DEFAULT NULL,
  course_id INT DEFAULT NULL,
  english_level VARCHAR(80) DEFAULT NULL,
  learning_goals TEXT,
  availability VARCHAR(180) DEFAULT NULL,
  status ENUM('pending','approved','rejected','additional_info_required','account_created') NOT NULL DEFAULT 'pending',
  admin_note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TIMESTAMP NULL,
  account_created_at TIMESTAMP NULL,
  CONSTRAINT fk_app_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(40) NOT NULL UNIQUE,
  application_id INT DEFAULT NULL UNIQUE,
  full_name VARCHAR(160) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  phone VARCHAR(60) DEFAULT NULL,
  location VARCHAR(160) DEFAULT NULL,
  password_hash VARCHAR(255) NOT NULL,
  must_change_password BOOLEAN NOT NULL DEFAULT TRUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_student_application FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS student_courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  course_id INT NOT NULL,
  enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_student_course (student_id, course_id),
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS team_members (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  role_title VARCHAR(160) NOT NULL,
  biography TEXT,
  profile_url VARCHAR(500),
  display_order INT DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS announcements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  body TEXT NOT NULL,
  audience ENUM('public','students','both') NOT NULL DEFAULT 'both',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  email VARCHAR(190) NOT NULL,
  subject VARCHAR(180) DEFAULT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO courses (title, category, description, level, duration, delivery_mode)
SELECT 'English Language Program', 'Language & Communication',
'Build confidence in speaking, reading, listening, and basic writing through regular practice and a supportive learning environment. The published program information says it is best suited to learners with some basic English knowledge.',
'Basic knowledge recommended', 'To be confirmed for each cohort', 'Online'
WHERE NOT EXISTS (SELECT 1 FROM courses WHERE title='English Language Program');

INSERT INTO courses (title, category, description, level, duration, delivery_mode)
SELECT 'Scholarship & University Admission Guidance', 'Higher Education',
'Practical guidance on discovering scholarship opportunities, understanding university admission requirements, and preparing stronger applications. Workshop dates and guest speakers should be confirmed before publication.',
'Open to interested learners', 'Workshop-based; dates announced separately', 'Online'
WHERE NOT EXISTS (SELECT 1 FROM courses WHERE title='Scholarship & University Admission Guidance');

INSERT INTO courses (title, category, description, level, duration, delivery_mode)
SELECT 'Career Awareness & Digital Skills', 'Career Development',
'Explore emerging career pathways, digital skills, technology, and ways to prepare for future opportunities. Specific learning activities are announced by the initiative.',
'Open to interested learners', 'To be announced', 'Online'
WHERE NOT EXISTS (SELECT 1 FROM courses WHERE title='Career Awareness & Digital Skills');

INSERT INTO team_members (name, role_title, biography, profile_url, display_order)
SELECT 'Benazir Sultani', 'Founder',
'Her early experience teaching younger students and girls inspired her commitment to educational access. Her interests include education, technology, artificial intelligence, career awareness, leadership, and creating opportunities for Afghan girls.',
'https://www.linkedin.com/in/benazir-sultani-b155b32a3/', 1
WHERE NOT EXISTS (SELECT 1 FROM team_members WHERE name='Benazir Sultani');

INSERT INTO team_members (name, role_title, biography, display_order)
SELECT 'Hasina Popal', 'Team Member',
'Brings experience in educational activities, youth leadership, volunteering, and community development, with a commitment to expanding learning opportunities for Afghan girls.', 2
WHERE NOT EXISTS (SELECT 1 FROM team_members WHERE name='Hasina Popal');

INSERT INTO team_members (name, role_title, biography, display_order)
SELECT 'Ayesha Gul Habibi', 'English Instructor',
'Currently pursuing a Bachelor’s degree in Computer Science and brings over two years of English teaching experience in online and in-person settings.', 3
WHERE NOT EXISTS (SELECT 1 FROM team_members WHERE name='Ayesha Gul Habibi');

INSERT INTO team_members (name, role_title, biography, display_order)
SELECT 'Arian Poya', 'Team Member',
'Undergraduate student at the Asian University for Women, with skills in graphic design, management, English communication, and digital technologies.', 4
WHERE NOT EXISTS (SELECT 1 FROM team_members WHERE name='Arian Poya');

INSERT INTO team_members (name, role_title, biography, display_order)
SELECT 'Ali Hussaini', 'Guest Contributor',
'Holds a Bachelor’s degree in Hospitality Management and Tourism and has completed studies in Electrical Engineering Technician. His professional experience includes work as an Automation Technician.', 5
WHERE NOT EXISTS (SELECT 1 FROM team_members WHERE name='Ali Hussaini');
