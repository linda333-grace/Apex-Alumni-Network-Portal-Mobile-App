-- ==============================================================================
-- APEX VOCATIONAL INSTITUTE - ALUMNI NETWORK PORTAL
-- Production Database Schema & Seed Data (MySQL / MariaDB)
-- Compatible with XAMPP (Apache + MySQL / phpMyAdmin)
-- ==============================================================================

CREATE DATABASE IF NOT EXISTS `mobile_alumni_network_portal` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `mobile_alumni_network_portal`;

SET FOREIGN_KEY_CHECKS = 0;

-- Drop existing tables in reverse dependency order
DROP TABLE IF EXISTS `notifications`;
DROP TABLE IF EXISTS `messages`;
DROP TABLE IF EXISTS `internship_applications`;
DROP TABLE IF EXISTS `internships`;
DROP TABLE IF EXISTS `mentorship_applications`;
DROP TABLE IF EXISTS `mentorship_programs`;
DROP TABLE IF EXISTS `post_comments`;
DROP TABLE IF EXISTS `post_likes`;
DROP TABLE IF EXISTS `posts`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `courses`;

SET FOREIGN_KEY_CHECKS = 1;

-- ------------------------------------------------------------------------------
-- 1. COURSES TABLE
-- Standard vocational trades/courses offered across institutes
-- ------------------------------------------------------------------------------
CREATE TABLE `courses` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(30) NOT NULL UNIQUE,
  `name` VARCHAR(150) NOT NULL UNIQUE,
  `category` VARCHAR(100) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `icon` VARCHAR(50) DEFAULT 'book-outline',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 2. USERS TABLE
-- Both Alumni Graduates and Current Trainees/Students
-- Passwords stored as BCrypt hashes (default test password: password123)
-- ------------------------------------------------------------------------------
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('alumni', 'student') NOT NULL DEFAULT 'student',
  `course` VARCHAR(150) NOT NULL,
  `institution` VARCHAR(150) NOT NULL DEFAULT 'Apex Vocational Technical Institute',
  `grad_year` VARCHAR(10) DEFAULT NULL,
  `current_level` VARCHAR(50) DEFAULT NULL,
  `company` VARCHAR(150) DEFAULT NULL,
  `job_title` VARCHAR(150) DEFAULT NULL,
  `bio` TEXT DEFAULT NULL,
  `skills` VARCHAR(255) DEFAULT NULL,
  `avatar` VARCHAR(255) DEFAULT NULL,
  `phone` VARCHAR(50) DEFAULT NULL,
  `whatsapp` VARCHAR(50) DEFAULT NULL,
  `is_available_for_mentorship` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_users_course` (`course`),
  INDEX `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 3. POSTS TABLE
-- Field experience stories, tool tips, exam guides shared by alumni
-- ------------------------------------------------------------------------------
CREATE TABLE `posts` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `content` TEXT NOT NULL,
  `course` VARCHAR(150) NOT NULL,
  `category` VARCHAR(100) NOT NULL DEFAULT 'Field Experience',
  `image_url` VARCHAR(255) DEFAULT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_posts_course` (`course`),
  INDEX `idx_posts_user` (`user_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 4. POST LIKES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE `post_likes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `post_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `unique_post_like` (`post_id`, `user_id`),
  FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 5. POST COMMENTS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE `post_comments` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `post_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `comment_text` TEXT NOT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_comments_post` (`post_id`),
  INDEX `idx_comments_user` (`user_id`),
  FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 6. MENTORSHIP PROGRAMS TABLE
-- Structured coaching offered by alumni to trainees
-- ------------------------------------------------------------------------------
CREATE TABLE `mentorship_programs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `mentor_id` INT NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `course` VARCHAR(150) NOT NULL,
  `description` TEXT NOT NULL,
  `format` VARCHAR(100) NOT NULL DEFAULT 'Hybrid / Practical',
  `duration` VARCHAR(100) NOT NULL DEFAULT '6 Weeks',
  `max_slots` INT NOT NULL DEFAULT 4,
  `topics` TEXT DEFAULT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_mentorship_course` (`course`),
  INDEX `idx_mentorship_mentor` (`mentor_id`),
  FOREIGN KEY (`mentor_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 7. MENTORSHIP APPLICATIONS TABLE
-- Trainees applying for mentorship programs
-- ------------------------------------------------------------------------------
CREATE TABLE `mentorship_applications` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `program_id` INT NOT NULL,
  `student_id` INT NOT NULL,
  `mentor_id` INT NOT NULL,
  `message` TEXT NOT NULL,
  `year_of_study` VARCHAR(50) DEFAULT NULL,
  `goals` TEXT DEFAULT NULL,
  `status` ENUM('pending','accepted','declined','completed') NOT NULL DEFAULT 'pending',
  `feedback_note` TEXT DEFAULT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_ma_mentor` (`mentor_id`),
  INDEX `idx_ma_student` (`student_id`),
  INDEX `idx_ma_program` (`program_id`),
  FOREIGN KEY (`program_id`) REFERENCES `mentorship_programs` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`mentor_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 8. INTERNSHIPS TABLE
-- Industrial attachments, apprenticeships, and jobs posted by alumni
-- ------------------------------------------------------------------------------
CREATE TABLE `internships` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `poster_id` INT NOT NULL,
  `company_name` VARCHAR(150) NOT NULL,
  `company_logo` VARCHAR(255) DEFAULT NULL,
  `title` VARCHAR(150) NOT NULL,
  `course` VARCHAR(150) NOT NULL,
  `internship_type` ENUM('full_time','part_time','apprenticeship','attachment') NOT NULL DEFAULT 'attachment',
  `location` VARCHAR(150) NOT NULL,
  `stipend` VARCHAR(100) DEFAULT 'Paid Allowance',
  `description` TEXT NOT NULL,
  `requirements` TEXT DEFAULT NULL,
  `application_email_or_link` VARCHAR(255) NOT NULL,
  `deadline` DATE DEFAULT NULL,
  `status` ENUM('active','closed') NOT NULL DEFAULT 'active',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_intern_course` (`course`),
  INDEX `idx_intern_poster` (`poster_id`),
  FOREIGN KEY (`poster_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 9. INTERNSHIP APPLICATIONS TABLE
-- Trainee applications for posted internships
-- ------------------------------------------------------------------------------
CREATE TABLE `internship_applications` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `internship_id` INT NOT NULL,
  `applicant_id` INT NOT NULL,
  `student_name` VARCHAR(150) NOT NULL,
  `student_email` VARCHAR(150) NOT NULL,
  `cover_letter` TEXT DEFAULT NULL,
  `phone` VARCHAR(50) DEFAULT NULL,
  `status` ENUM('submitted','reviewed','shortlisted','accepted','rejected') NOT NULL DEFAULT 'submitted',
  `applied_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `unique_internship_applicant` (`internship_id`, `applicant_id`),
  INDEX `idx_ia_internship` (`internship_id`),
  INDEX `idx_ia_applicant` (`applicant_id`),
  FOREIGN KEY (`internship_id`) REFERENCES `internships` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`applicant_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 10. MESSAGES TABLE
-- Threaded 1-on-1 Direct Messaging between students and alumni
-- ------------------------------------------------------------------------------
CREATE TABLE `messages` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `sender_id` INT NOT NULL,
  `receiver_id` INT NOT NULL,
  `message` TEXT NOT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_msg_sender` (`sender_id`),
  INDEX `idx_msg_receiver` (`receiver_id`),
  FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`receiver_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 11. NOTIFICATIONS TABLE
-- Real-time activity alerts (mentorship status, internship reviews, likes, DMs)
-- ------------------------------------------------------------------------------
CREATE TABLE `notifications` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `title` VARCHAR(150) NOT NULL,
  `message` TEXT NOT NULL,
  `type` VARCHAR(50) NOT NULL DEFAULT 'general',
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_notif_user` (`user_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ==============================================================================
-- SEED DATA INSERTION
-- Authentic vocational records, verified bcrypt hashes (password: password123)
-- ==============================================================================

-- 1. Insert Standard Vocational Courses
INSERT INTO `courses` (`code`, `name`, `category`, `description`, `icon`) VALUES
('ELEC101', 'Electrical Installation & Renewable Energy', 'Engineering & Technology', 'Wiring, commercial distribution boards, solar PV installations, and electrical testing.', 'flash-outline'),
('AUTO102', 'Automotive Technology & Heavy Machinery', 'Mechanical & Transportation', 'Engine diagnostics, electronic vehicle systems, braking hydraulics, and fleet maintenance.', 'car-sport-outline'),
('PLUMB103', 'Plumbing & Pipefitting Technology', 'Civil & Mechanical', 'Domestic water distribution, sanitary drainage systems, pump mechanics, and industrial valves.', 'water-outline'),
('WELD104', 'Welding & Metal Fabrication', 'Manufacturing & Metallurgy', 'Shielded metal arc welding (SMAW), TIG/MIG precision welding, and structural steel fabrication.', 'flame-outline'),
('CONST105', 'Building & Civil Construction', 'Civil Engineering', 'Structural masonry, architectural reinforcement, surveying, site safety, and quality estimation.', 'business-outline'),
('CUL106', 'Culinary Arts & Hospitality Management', 'Hospitality & Services', 'Professional culinary craft, pastry production, food safety protocols, and commercial banquet operations.', 'restaurant-outline'),
('FASH107', 'Fashion Design & Garment Construction', 'Creative Arts & Textiles', 'Industrial pattern drafting, bespoke tailoring, garment assembly, and textile chemistry.', 'cut-outline'),
('ICT108', 'Information & Network Technology', 'Digital Technology', 'Enterprise networking, computer hardware diagnostics, structured cabling, and IT systems administration.', 'hardware-chip-outline'),
('BEAUT109', 'Cosmetology, Hairdressing & Beauty Therapy', 'Personal Services', 'Advanced cosmetology, chemical treatments, salon health codes, and client care.', 'sparkles-outline'),
('CARP110', 'Carpentry & Joinery', 'Construction & Woodcraft', 'Architectural joinery, roofing truss systems, timber finishing, and cabinetry construction.', 'hammer-outline');

-- 2. Insert Users (Alumni & Students, password: password123)
INSERT INTO `users` (
  `id`, `name`, `email`, `password`, `role`, `course`, `institution`,
  `grad_year`, `current_level`, `company`, `job_title`, `bio`, `skills`,
  `avatar`, `phone`, `whatsapp`, `is_available_for_mentorship`
) VALUES
(1, 'Marcus Vance', 'marcus.vance@alumni.portal', '$2y$10$Hbi0X7MVEtbLVGjdjLf1te7JpEl89bfxpibfX.qM2lOXBS/nXS2Vi', 'alumni', 'Electrical Installation & Renewable Energy', 'Apex Vocational Technical Institute', '2021', NULL, 'VoltCraft Power Solutions', 'Lead Solar Grid Engineer', 'Certified master electrician specializing in commercial off-grid solar infrastructure. Passionate about guiding young trainees into renewable energy careers.', 'Commercial Wiring, Solar PV Design, Inverter Commissioning, Safety Compliance', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400', '+256701234567', '+256701234567', 1),
(2, 'Chef Elena Rostova', 'elena.rostova@alumni.portal', '$2y$10$Hbi0X7MVEtbLVGjdjLf1te7JpEl89bfxpibfX.qM2lOXBS/nXS2Vi', 'alumni', 'Culinary Arts & Hospitality Management', 'Apex Vocational Technical Institute', '2019', NULL, 'The Grand Horizon Bistro & Catering', 'Executive Pastry Chef & Owner', 'From institute apprentice to restaurant owner. I mentor ambitious culinary students on menu design, kitchen hygiene standards, and launching food businesses.', 'French Pastry, Cost Control, HACCP Sanitation, Artisan Breadmaking', 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400', '+256702345678', '+256702345678', 1),
(3, 'David Kim', 'david.kim@alumni.portal', '$2y$10$Hbi0X7MVEtbLVGjdjLf1te7JpEl89bfxpibfX.qM2lOXBS/nXS2Vi', 'alumni', 'Automotive Technology & Heavy Machinery', 'Apex Vocational Technical Institute', '2020', NULL, 'Precision Turbo & EV Garage', 'Master Diagnostic Specialist', 'Focusing on the transition from internal combustion engines to hybrid and electric vehicles. Always open to hosting serious apprentices.', 'OBD-II Scanning, CAN Bus Diagnostics, EV Battery Packs, Turbo Overhauls', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400', '+256703456789', '+256703456789', 1),
(4, 'Frank Miller', 'frank.miller@alumni.portal', '$2y$10$Hbi0X7MVEtbLVGjdjLf1te7JpEl89bfxpibfX.qM2lOXBS/nXS2Vi', 'alumni', 'Welding & Metal Fabrication', 'Apex Vocational Technical Institute', '2018', NULL, 'Titan Industrial Works', 'Quality Control Welding Inspector', 'AWS certified weld inspector. I believe strong foundational joint fit-up and metallurgy knowledge are what separate hobbyists from high-earning industrial welders.', 'MIG/TIG Welding, Pressure Vessel Testing, Blueprints, Pipe Welding (6G)', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400', '+256704567890', '+256704567890', 1),
(5, 'Sarah Nakato', 'sarah.nakato@alumni.portal', '$2y$10$Hbi0X7MVEtbLVGjdjLf1te7JpEl89bfxpibfX.qM2lOXBS/nXS2Vi', 'alumni', 'Information & Network Technology', 'Apex Vocational Technical Institute', '2022', NULL, 'FiberNet Infrastructure Ltd', 'Senior Network Operations Specialist', 'Managing fiber optic backbones and enterprise Cisco routing. Helping vocational students build practical lab testbenches and get Cisco/CompTIA certified.', 'Fiber Splicing, Cisco IOS, VLAN Trunking, Network Firewalls, Linux', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400', '+256705678901', '+256705678901', 1),
(6, 'Amina Diallo', 'amina.diallo@student.portal', '$2y$10$Hbi0X7MVEtbLVGjdjLf1te7JpEl89bfxpibfX.qM2lOXBS/nXS2Vi', 'student', 'Electrical Installation & Renewable Energy', 'Apex Vocational Technical Institute', NULL, 'Year 2 - Advanced Certificate', NULL, 'Electrical Apprentice', 'Second-year vocational student passionate about domestic and industrial renewable installations. Looking for field mentors and apprenticeship opportunities.', 'Conduit Bending, Circuit Breaker Panels, Single-Phase Wiring', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400', '+256771122334', '+256771122334', 0),
(7, 'Jordan Lee', 'jordan.lee@student.portal', '$2y$10$Hbi0X7MVEtbLVGjdjLf1te7JpEl89bfxpibfX.qM2lOXBS/nXS2Vi', 'student', 'Automotive Technology & Heavy Machinery', 'Apex Vocational Technical Institute', NULL, 'Final Year Diploma', NULL, 'Automotive Trainee', 'Finishing my final semester in Automotive Technology. Seeking an internship focused on modern electronic transmission repairs and EFI diagnostics.', 'Brake Servicing, Sensor Testing, Engine Assembly, Workshop Safety', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400', '+256772233445', '+256772233445', 0),
(8, 'Brian Ochieng', 'brian.ochieng@student.portal', '$2y$10$Hbi0X7MVEtbLVGjdjLf1te7JpEl89bfxpibfX.qM2lOXBS/nXS2Vi', 'student', 'Welding & Metal Fabrication', 'Apex Vocational Technical Institute', NULL, 'Year 1 - National Certificate', NULL, 'Welding Trainee', 'Passionate about structural steel design and TIG welding. Looking to learn practical tips from experienced alumni working on industrial sites.', 'Oxy-fuel Cutting, Shielded Arc (SMAW), Metal Grinding', 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=400', '+256773344556', '+256773344556', 0);

-- 3. Insert Posts
INSERT INTO `posts` (`id`, `user_id`, `title`, `content`, `course`, `category`, `image_url`, `created_at`) VALUES
(1, 1, 'From Workshop Benches to Commissioning a 120kW Solar Farm', 'Three years ago, I was sitting in Workshop 4 practicing star-delta motor starters and pulling 6mm cable. Last week, our engineering team fully commissioned a 120kW off-grid solar installation powering a rural dairy processing facility.\n\nMy top advice to current Electrical trainees:\n1. Master the multimeter and insulation resistance testing inside out.\n2. Never cut corners on earthing and bonding; it is what sets true professionals apart.\n3. Take renewable energy electives seriously — demand in the commercial sector is skyrocketing!\n\nFeel free to reach out via DM or WhatsApp if you have questions about solar system calculations!', 'Electrical Installation & Renewable Energy', 'Career Journey & Field Insight', 'https://images.unsplash.com/photo-1509391365360-2e959784a276?w=800', '2026-09-08 10:30:00'),
(2, 2, 'The Secret to Kitchen Leadership: Discipline, Prep & Recipe Costing', 'When culinary trainees ask me what matters most in a commercial kitchen, they often expect me to talk about exotic plating or signature sauces.\n\nIn reality, what turns an institute graduate into a head chef is knife safety, meticulous mise-en-place, and understanding yield percentages. If you can control food waste and keep cool during 80-cover dinner rushes, every top restaurant will want you.\n\nWe are opening two pastry apprenticeships at The Grand Horizon Bistro for our institute''s graduating students this month!', 'Culinary Arts & Hospitality Management', 'Industry Standards & Advice', 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800', '2026-09-08 14:15:00'),
(3, 3, 'Why Automotive Students Must Embrace CAN-Bus & Oscilloscopes', 'Gone are the days when automotive mechanics only needed wrenches and a hammer. In today''s workshop, more than 60% of modern vehicular faults are electronic or sensor-driven.\n\nIf you are currently studying Automotive Technology, spend as much time with the diagnostic scanner and wiring schematics as you do with physical engine overhaul. Learn how to interpret fuel trim live data and sensor wave patterns. That skill will guarantee you high placement anywhere in the region.', 'Automotive Technology & Heavy Machinery', 'Technical Expertise', 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=800', '2026-09-09 09:00:00'),
(4, 4, 'Passing Your First 6G Pipe Welding Certification Test', 'I still remember the nerves during my first 6G pipe bend test. The inspector brought out the hydraulic press and I held my breath.\n\nHere are 3 critical tips for current Welding & Fabrication students preparing for exams:\n1. Root pass penetration requires steady arc length control — don''t rush the travel speed.\n2. Clean every single pass with wire brush and grinder. Trapped slag will fail your X-ray inspection every time.\n3. Position comfort is key: brace your elbow and practice muscle memory before striking the arc.', 'Welding & Metal Fabrication', 'Practical Field Tips', 'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?w=800', '2026-09-09 16:45:00'),
(5, 5, 'From Vocational Cabling to High-Availability Enterprise Networks', 'Structured cabling was the first module I ever did in my vocational ICT course. Some students thought punching down keystone jacks and crimping RJ-45s was tedious, but that attention to physical layer standards opened doors for me at telecommunication firms.\n\nNever look down on foundational vocational skills. They build the intuition you need when troubleshooting complex routing loops and fiber attenuation!', 'Information & Network Technology', 'Career Insight', 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800', '2026-09-10 11:20:00');

-- 4. Insert Post Likes
INSERT INTO `post_likes` (`post_id`, `user_id`, `created_at`) VALUES
(1, 6, '2026-09-08 11:00:00'),
(1, 7, '2026-09-08 12:30:00'),
(1, 8, '2026-09-08 13:00:00'),
(2, 6, '2026-09-08 15:00:00'),
(3, 7, '2026-09-09 10:15:00'),
(4, 8, '2026-09-09 17:30:00'),
(5, 6, '2026-09-10 12:00:00');

-- 5. Insert Post Comments
INSERT INTO `post_comments` (`post_id`, `user_id`, `comment_text`, `created_at`) VALUES
(1, 6, 'Thank you so much Mr. Marcus! We are currently working on inverter sizing in Workshop 3 and your post is so encouraging.', '2026-09-08 11:15:00'),
(1, 7, 'Incredible milestone, congratulations Marcus! Great to see our vocational alumni leading big renewable projects.', '2026-09-08 12:45:00'),
(2, 6, 'I will share this with the culinary students in my hostel, this advice on food waste and costing is golden.', '2026-09-08 15:10:00'),
(3, 7, 'Spot on Mr. Kim. We just started our electronic injection diagnostics module and oscilloscopes really demystify sensor faults!', '2026-09-09 10:25:00'),
(4, 8, 'Mr. Frank, do you recommend practicing 6G with 7018 low-hydrogen electrodes directly or beginning on flat plates first?', '2026-09-09 17:40:00');

-- 6. Insert Mentorship Programs
INSERT INTO `mentorship_programs` (`id`, `mentor_id`, `title`, `course`, `description`, `format`, `duration`, `max_slots`, `topics`) VALUES
(1, 1, 'Solar PV Installation & Industrial Field Prep', 'Electrical Installation & Renewable Energy', 'Intensive hands-on mentorship program designed to bridge the gap between classroom theory and commercial renewable energy project commissioning.', 'Hybrid (Practical site visits + remote 1-on-1)', '6 Weeks', 4, 'Week 1: Site survey & solar irradiance calculation. Week 2: Inverter sizing and MPPT selection. Week 3: Battery storage chemistry (Lithium vs AGM). Week 4: Safety, earthing & surge arrestors. Week 5: Practical wiring schematics. Week 6: Mock job interview & portfolio preparation.'),
(2, 2, 'Culinary Craft, Menu Costing & Kitchen Leadership', 'Culinary Arts & Hospitality Management', 'Personalized mentorship covering commercial culinary standards, food safety audits, kitchen management, and launching artisan food ventures.', 'In-Person Kitchen Shadowing & Weekend Reviews', '4 Weeks', 3, 'Recipe standardization, food cost formula mastery, inventory control, health inspection compliance, and presentation plating.'),
(3, 3, 'Modern Automotive Diagnostics & EV Foundations', 'Automotive Technology & Heavy Machinery', 'One-on-one technical coaching focusing on mastering electronic scan tools, reading CAN-bus waveforms, and safety protocols for high-voltage hybrid vehicles.', 'Bi-weekly Diagnostic Lab Sessions', '8 Weeks', 4, 'Digital storage oscilloscopes, interpreting live sensor PIDs, fuel injection timing, hybrid motor safety disconnect procedures.'),
(4, 4, 'Industrial Pipe Welding & AWS Certification Preparation', 'Welding & Metal Fabrication', 'Direct mentorship for final-year students preparing for high-stakes certification bend tests, X-ray weld assessments, and structural steel jobs.', 'Weekend Workshop Practical Coaching', '5 Weeks', 3, 'Joint preparation, torch angle control, heat input management, TIG walking-the-cup technique, and destructive testing analysis.');

-- 7. Insert Mentorship Applications
INSERT INTO `mentorship_applications` (`id`, `program_id`, `student_id`, `mentor_id`, `message`, `year_of_study`, `goals`, `status`, `feedback_note`) VALUES
(1, 1, 6, 1, 'Dear Mr. Marcus, I am a second-year electrical student eager to specialize in solar microgrids. I have completed domestic wiring with top marks and wish to learn real commercial inverter commissioning under your guidance.', 'Year 2 - Advanced Certificate', 'Mastering off-grid solar design and getting prepared for my upcoming industrial attachment.', 'accepted', 'Welcome aboard Amina! Please message me via WhatsApp so we can coordinate our first site visit this Saturday.'),
(2, 3, 7, 3, 'Hi Mr. Kim, I am passionate about diagnostic troubleshooting. I would be honored to join your CAN-bus and EV program to sharpen my electronic testing abilities.', 'Final Year Diploma', 'Becoming a certified diagnostic technician for modern hybrid vehicles.', 'pending', NULL);

-- 8. Insert Internships
INSERT INTO `internships` (`id`, `poster_id`, `company_name`, `company_logo`, `title`, `course`, `internship_type`, `location`, `stipend`, `description`, `requirements`, `application_email_or_link`, `deadline`, `status`) VALUES
(1, 1, 'VoltCraft Power Solutions', 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=400', 'Junior Solar Installation Technician (Industrial Attachment)', 'Electrical Installation & Renewable Energy', 'attachment', 'Industrial Area, Sector 4 (On-site)', 'UGX 450,000 / month + Transport Allowance', 'VoltCraft is seeking 2 motivated electrical trainees from our vocational institute for a 3-month industrial attachment on our upcoming 300kW commercial rooftop solar project. You will work directly under certified master electricians.', '1. Active student or recent graduate in Electrical Installation.\n2. Knowledge of basic safety protocols (PPE mandatory).\n3. Ability to read electrical single-line diagrams.\n4. Eagerness to work on physical site installations.', 'careers@voltcraftpower.com', DATE_ADD(CURRENT_DATE, INTERVAL 30 DAY), 'active'),
(2, 2, 'The Grand Horizon Bistro', 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400', 'Pastry & Cold Kitchen Apprenticeship', 'Culinary Arts & Hospitality Management', 'apprenticeship', 'Central Heights District', 'UGX 500,000 / month + Staff Meals provided', 'A fast-paced, high-standard culinary apprenticeship opportunity at one of the city''s premier bistros. You will rotate through bakery, cold larder, and evening dessert service under executive chef supervision.', '1. Completed or pursuing diploma in Culinary Arts & Hospitality.\n2. Exceptional hygiene and timekeeping.\n3. Passion for artisan breads and plated desserts.', 'kitchen@grandhorizonbistro.com', DATE_ADD(CURRENT_DATE, INTERVAL 21 DAY), 'active'),
(3, 3, 'Precision Turbo & EV Garage', 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=400', 'Automotive Diagnostic Trainee', 'Automotive Technology & Heavy Machinery', 'attachment', 'Autopark Boulevard, Bay 12', 'UGX 400,000 / month + Tool Allowance', 'Hands-on training position for students looking to specialize in modern vehicle electronic diagnostics, EFI systems, and hybrid battery maintenance.', '1. Automotive technology student with good understanding of automotive electronics.\n2. Familiar with workshop safety and scan tools.\n3. Diligent, disciplined, and detail-oriented.', 'recruitment@precisionturbogarage.com', DATE_ADD(CURRENT_DATE, INTERVAL 45 DAY), 'active'),
(4, 4, 'Titan Industrial Works', 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=400', 'Structural Fabrication & Welding Apprentice', 'Welding & Metal Fabrication', 'apprenticeship', 'East Heavy Manufacturing Zone', 'UGX 480,000 / month + Safety Gear provided', 'Join our fabrication plant working on warehouse structural steel beams, storage silos, and custom agricultural machinery.', '1. Completed basic welding training (SMAW or MIG).\n2. Familiar with angle grinders, drill presses, and oxy-fuel cutting.\n3. Strong work ethic and commitment to zero-injury protocols.', 'jobs@titanindustrialworks.com', DATE_ADD(CURRENT_DATE, INTERVAL 14 DAY), 'active');

-- 9. Insert Internship Applications
INSERT INTO `internship_applications` (`id`, `internship_id`, `applicant_id`, `student_name`, `student_email`, `cover_letter`, `phone`, `status`) VALUES
(1, 1, 6, 'Amina Diallo', 'amina.diallo@student.portal', 'I am enthusiastic about applying for this attachment. I have maintained a GPA of 4.8 in Electrical Installation and finished my domestic wiring practical assessment with distinction.', '+256771122334', 'shortlisted'),
(2, 3, 7, 'Jordan Lee', 'jordan.lee@student.portal', 'I am eager to contribute to Precision Turbo. I have hands-on experience in our school workshop servicing fuel injectors and braking systems.', '+256772233445', 'submitted');

-- 10. Insert Messages
INSERT INTO `messages` (`id`, `sender_id`, `receiver_id`, `message`, `is_read`, `created_at`) VALUES
(1, 6, 1, 'Hello Mr. Marcus! I have submitted my application for your solar mentorship program.', 1, '2026-09-08 11:30:00'),
(2, 1, 6, 'Hello Amina! I reviewed your practical scores and I am very impressed. I accepted your application!', 1, '2026-09-08 12:00:00'),
(3, 6, 1, 'Thank you so much! What should I prepare before Saturday''s site briefing?', 1, '2026-09-08 12:15:00'),
(4, 1, 6, 'Bring your safety boots and basic multimeter. I will send you the site coordinates via WhatsApp.', 0, '2026-09-08 12:30:00');

-- 11. Insert Notifications
INSERT INTO `notifications` (`id`, `user_id`, `title`, `message`, `type`, `is_read`, `created_at`) VALUES
(1, 6, 'Mentorship Accepted!', 'Marcus Vance accepted your application for the Solar PV Installation program.', 'mentorship', 1, '2026-09-08 12:00:00'),
(2, 6, 'Application Shortlisted', 'VoltCraft Power Solutions shortlisted your industrial attachment application.', 'internship', 0, '2026-09-09 14:00:00'),
(3, 1, 'New Mentorship Applicant', 'Amina Diallo applied for your Solar PV Installation program.', 'mentorship', 1, '2026-09-08 11:30:00'),
(4, 7, 'New Internship Posted', 'Precision Turbo & EV Garage posted a new Automotive Diagnostic Trainee role.', 'internship', 0, '2026-09-09 09:30:00');

COMMIT;
