<?php
// api/database/seed.php
// Run via CLI: php api/database/seed.php
// Or via browser: http://localhost/alumni%20network%20portal%20app/mobile-app/api/database/seed.php

$db_host = '127.0.0.1';
$db_port = '3306';
$db_name = 'mobile_alumni_network_portal';
$db_user = 'root';
$db_pass = '';

try {
    $pdo = new PDO("mysql:host=$db_host;port=$db_port;charset=utf8mb4", $db_user, $db_pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    ]);
    $pdo->exec("CREATE DATABASE IF NOT EXISTS `$db_name` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    $pdo->exec("USE `$db_name`");
} catch (PDOException $e) {
    die("Database setup failed: " . $e->getMessage() . "\n");
}

echo "Migrating database tables with 'course' terminology...\n";

// Disable foreign key checks for clean drop/create
$pdo->exec("SET FOREIGN_KEY_CHECKS = 0;");

$tables = [
    'internship_applications',
    'internships',
    'mentorship_applications',
    'mentorship_programs',
    'post_comments',
    'post_likes',
    'posts',
    'messages',
    'notifications',
    'users',
    'courses'
];

foreach ($tables as $t) {
    $pdo->exec("DROP TABLE IF EXISTS `$t`;");
}

// 1. Courses Table
$pdo->exec("
CREATE TABLE `courses` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(30) NOT NULL UNIQUE,
  `name` VARCHAR(150) NOT NULL UNIQUE,
  `category` VARCHAR(100) NOT NULL,
  `description` TEXT,
  `icon` VARCHAR(50) DEFAULT 'book-outline',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
");

// 2. Users Table (Alumni & Students)
$pdo->exec("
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
  INDEX (`course`),
  INDEX (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
");

// 3. Posts (Alumni Experience & Insights)
$pdo->exec("
CREATE TABLE `posts` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `content` TEXT NOT NULL,
  `course` VARCHAR(150) NOT NULL,
  `category` VARCHAR(100) NOT NULL DEFAULT 'Field Experience',
  `image_url` VARCHAR(255) DEFAULT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX (`course`),
  INDEX (`user_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
");

// 4. Post Likes
$pdo->exec("
CREATE TABLE `post_likes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `post_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `unique_post_like` (`post_id`, `user_id`),
  FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
");

// 5. Post Comments
$pdo->exec("
CREATE TABLE `post_comments` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `post_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `comment_text` TEXT NOT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX (`post_id`),
  INDEX (`user_id`),
  FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
");

// 6. Mentorship Programs
$pdo->exec("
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
  INDEX (`course`),
  INDEX (`mentor_id`),
  FOREIGN KEY (`mentor_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
");

// 7. Mentorship Applications
$pdo->exec("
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
  INDEX (`mentor_id`),
  INDEX (`student_id`),
  INDEX (`program_id`),
  FOREIGN KEY (`program_id`) REFERENCES `mentorship_programs` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`mentor_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
");

// 8. Internships
$pdo->exec("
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
  INDEX (`course`),
  INDEX (`poster_id`),
  FOREIGN KEY (`poster_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
");

// 9. Internship Applications
$pdo->exec("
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
  INDEX (`internship_id`),
  INDEX (`applicant_id`),
  FOREIGN KEY (`internship_id`) REFERENCES `internships` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`applicant_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
");

// 10. Messages (Direct Messaging / DM)
$pdo->exec("
CREATE TABLE `messages` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `sender_id` INT NOT NULL,
  `receiver_id` INT NOT NULL,
  `message` TEXT NOT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX (`sender_id`),
  INDEX (`receiver_id`),
  FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`receiver_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
");

// 11. Notifications
$pdo->exec("
CREATE TABLE `notifications` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `title` VARCHAR(150) NOT NULL,
  `message` TEXT NOT NULL,
  `type` VARCHAR(50) NOT NULL DEFAULT 'general',
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX (`user_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
");

$pdo->exec("SET FOREIGN_KEY_CHECKS = 1;");

echo "Tables created successfully. Now inserting vocational courses and authentic data...\n";

// Insert Courses
$courses = [
    ['ELEC101', 'Electrical Installation & Renewable Energy', 'Engineering & Technology', 'Wiring, commercial distribution boards, solar PV installations, and electrical testing.', 'flash-outline'],
    ['AUTO102', 'Automotive Technology & Heavy Machinery', 'Mechanical & Transportation', 'Engine diagnostics, electronic vehicle systems, braking hydraulics, and fleet maintenance.', 'car-sport-outline'],
    ['PLUMB103', 'Plumbing & Pipefitting Technology', 'Civil & Mechanical', 'Domestic water distribution, sanitary drainage systems, pump mechanics, and industrial valves.', 'water-outline'],
    ['WELD104', 'Welding & Metal Fabrication', 'Manufacturing & Metallurgy', 'Shielded metal arc welding (SMAW), TIG/MIG precision welding, and structural steel fabrication.', 'flame-outline'],
    ['CONST105', 'Building & Civil Construction', 'Civil Engineering', 'Structural masonry, architectural reinforcement, surveying, site safety, and quality estimation.', 'business-outline'],
    ['CUL106', 'Culinary Arts & Hospitality Management', 'Hospitality & Services', 'Professional culinary craft, pastry production, food safety protocols, and commercial banquet operations.', 'restaurant-outline'],
    ['FASH107', 'Fashion Design & Garment Construction', 'Creative Arts & Textiles', 'Industrial pattern drafting, bespoke tailoring, garment assembly, and textile chemistry.', 'cut-outline'],
    ['ICT108', 'Information & Network Technology', 'Digital Technology', 'Enterprise networking, computer hardware diagnostics, structured cabling, and IT systems administration.', 'hardware-chip-outline'],
    ['BEAUT109', 'Cosmetology, Hairdressing & Beauty Therapy', 'Personal Services', 'Advanced cosmetology, chemical treatments, salon health codes, and client care.', 'sparkles-outline'],
    ['CARP110', 'Carpentry & Joinery', 'Construction & Woodcraft', 'Architectural joinery, roofing truss systems, timber finishing, and cabinetry construction.', 'hammer-outline'],
];

$stmt = $pdo->prepare("INSERT INTO `courses` (`code`, `name`, `category`, `description`, `icon`) VALUES (?, ?, ?, ?, ?)");
foreach ($courses as $c) {
    $stmt->execute($c);
}

// Common bcrypt password for seed accounts
$passwordHash = password_hash('password123', PASSWORD_BCRYPT);

// Insert Users (Alumni and Students)
$users = [
    // Alumni
    [
        'Marcus Vance',
        'marcus.vance@alumni.portal',
        $passwordHash,
        'alumni',
        'Electrical Installation & Renewable Energy',
        'Apex Vocational Technical Institute',
        '2021',
        NULL,
        'VoltCraft Power Solutions',
        'Lead Solar Grid Engineer',
        'Certified master electrician specializing in commercial off-grid solar infrastructure. Passionate about guiding young electricians into renewable energy careers.',
        'Commercial Wiring, Solar PV Design, Inverter Commissioning, Safety Compliance',
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
        '+256701234567',
        '+256701234567',
        1
    ],
    [
        'Chef Elena Rostova',
        'elena.rostova@alumni.portal',
        $passwordHash,
        'alumni',
        'Culinary Arts & Hospitality Management',
        'Apex Vocational Technical Institute',
        '2019',
        NULL,
        'The Grand Horizon Bistro & Catering',
        'Executive Pastry Chef & Owner',
        'From institute apprentice to restaurant owner. I mentor ambitious culinary students on menu design, kitchen hygiene standards, and launching food businesses.',
        'French Pastry, Cost Control, HACCP Sanitation, Artisan Breadmaking',
        'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400',
        '+256702345678',
        '+256702345678',
        1
    ],
    [
        'David Kim',
        'david.kim@alumni.portal',
        $passwordHash,
        'alumni',
        'Automotive Technology & Heavy Machinery',
        'Apex Vocational Technical Institute',
        '2020',
        NULL,
        'Precision Turbo & EV Garage',
        'Master Diagnostic Specialist',
        'Focusing on the transition from internal combustion engines to hybrid and electric vehicles. Always open to hosting serious apprentices.',
        'OBD-II Scanning, CAN Bus Diagnostics, EV Battery Packs, Turbo Overhauls',
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
        '+256703456789',
        '+256703456789',
        1
    ],
    [
        'Frank Miller',
        'frank.miller@alumni.portal',
        $passwordHash,
        'alumni',
        'Welding & Metal Fabrication',
        'Apex Vocational Technical Institute',
        '2018',
        NULL,
        'Titan Industrial Works',
        'Quality Control Welding Inspector',
        'AWS certified weld inspector. I believe strong foundational joint fit-up and metallurgy knowledge are what separate hobbyists from high-earning industrial welders.',
        'MIG/TIG Welding, Pressure Vessel Testing, Blueprints, Pipe Welding (6G)',
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400',
        '+256704567890',
        '+256704567890',
        1
    ],
    [
        'Sarah Nakato',
        'sarah.nakato@alumni.portal',
        $passwordHash,
        'alumni',
        'Information & Network Technology',
        'Apex Vocational Technical Institute',
        '2022',
        NULL,
        'FiberNet Infrastructure Ltd',
        'Senior Network Operations Specialist',
        'Managing fiber optic backbones and enterprise Cisco routing. Helping vocational students build practical lab testbenches and get Cisco/CompTIA certified.',
        'Fiber Splicing, Cisco IOS, VLAN Trunking, Network Firewalls, Linux',
        'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400',
        '+256705678901',
        '+256705678901',
        1
    ],
    // Students
    [
        'Amina Diallo',
        'amina.diallo@student.portal',
        $passwordHash,
        'student',
        'Electrical Installation & Renewable Energy',
        'Apex Vocational Technical Institute',
        NULL,
        'Year 2 - Advanced Certificate',
        NULL,
        'Electrical Apprentice',
        'Second-year vocational student passionate about domestic and industrial renewable installations. Looking for field mentors and apprenticeship opportunities.',
        'Conduit Bending, Circuit Breaker Panels, Single-Phase Wiring',
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400',
        '+256771122334',
        '+256771122334',
        0
    ],
    [
        'Jordan Lee',
        'jordan.lee@student.portal',
        $passwordHash,
        'student',
        'Automotive Technology & Heavy Machinery',
        'Apex Vocational Technical Institute',
        NULL,
        'Final Year Diploma',
        NULL,
        'Automotive Trainee',
        'Finishing my final semester in Automotive Technology. Seeking an internship focused on modern electronic transmission repairs and EFI diagnostics.',
        'Brake Servicing, Sensor Testing, Engine Assembly, Workshop Safety',
        'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400',
        '+256772233445',
        '+256772233445',
        0
    ],
    [
        'Brian Ochieng',
        'brian.ochieng@student.portal',
        $passwordHash,
        'student',
        'Welding & Metal Fabrication',
        'Apex Vocational Technical Institute',
        NULL,
        'Year 1 - National Certificate',
        NULL,
        'Welding Trainee',
        'Passionate about structural steel design and TIG welding. Looking to learn practical tips from experienced alumni working on industrial sites.',
        'Oxy-fuel Cutting, Shielded Arc (SMAW), Metal Grinding',
        'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=400',
        '+256773344556',
        '+256773344556',
        0
    ]
];

$stmt = $pdo->prepare("
INSERT INTO `users` (
  `name`, `email`, `password`, `role`, `course`, `institution`,
  `grad_year`, `current_level`, `company`, `job_title`, `bio`, `skills`,
  `avatar`, `phone`, `whatsapp`, `is_available_for_mentorship`
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
");

foreach ($users as $u) {
    $stmt->execute($u);
}

// Insert Alumni Experience Posts
$posts = [
    [
        1, // Marcus Vance (Electrical)
        'From Workshop Benches to Commissioning a 120kW Solar Farm',
        "Three years ago, I was sitting in Workshop 4 practicing star-delta motor starters and pulling 6mm cable. Last week, our engineering team fully commissioned a 120kW off-grid solar installation powering a rural dairy processing facility.\n\nMy top advice to current Electrical students:\n1. Master the multimeter and insulation resistance testing inside out.\n2. Never cut corners on earthing and bonding; it is what sets true professionals apart.\n3. Take renewable energy electives seriously — demand in the commercial sector is skyrocketing!\n\nFeel free to reach out via DM or WhatsApp if you have questions about solar system calculations!",
        'Electrical Installation & Renewable Energy',
        'Career Journey & Field Insight',
        'https://images.unsplash.com/photo-1509391365360-2e959784a276?w=800'
    ],
    [
        2, // Chef Elena Rostova (Culinary)
        'The Secret to Kitchen Leadership: Discipline, Prep & Recipe Costing',
        "When culinary trainees ask me what matters most in a commercial kitchen, they often expect me to talk about exotic plating or signature sauces.\n\nIn reality, what turns an institute graduate into a head chef is knife safety, meticulous mise-en-place, and understanding yield percentages. If you can control food waste and keep cool during 80-cover dinner rushes, every top restaurant will want you.\n\nWe are opening two pastry apprenticeships at The Grand Horizon Bistro for our institute's graduating students this month!",
        'Culinary Arts & Hospitality Management',
        'Industry Standards & Advice',
        'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800'
    ],
    [
        3, // David Kim (Automotive)
        'Why Automotive Students Must Embrace CAN-Bus & Oscilloscopes',
        "Gone are the days when automotive mechanics only needed wrenches and a hammer. In today's workshop, more than 60% of modern vehicular faults are electronic or sensor-driven.\n\nIf you are currently studying Automotive Technology, spend as much time with the diagnostic scanner and wiring schematics as you do with physical engine overhaul. Learn how to interpret fuel trim live data and sensor wave patterns. That skill will guarantee you high placement anywhere in the region.",
        'Automotive Technology & Heavy Machinery',
        'Technical Expertise',
        'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=800'
    ],
    [
        4, // Frank Miller (Welding)
        'Passing Your First 6G Pipe Welding Certification Test',
        "I still remember the nerves during my first 6G pipe bend test. The inspector brought out the hydraulic press and I held my breath.\n\nHere are 3 critical tips for current Welding & Fabrication students preparing for exams:\n1. Root pass penetration requires steady arc length control — don't rush the travel speed.\n2. Clean every single pass with wire brush and grinder. Trapped slag will fail your X-ray inspection every time.\n3. Position comfort is key: brace your elbow and practice muscle memory before striking the arc.",
        'Welding & Metal Fabrication',
        'Practical Field Tips',
        'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?w=800'
    ],
    [
        5, // Sarah Nakato (ICT)
        'From Vocational Cabling to High-Availability Enterprise Networks',
        "Structured cabling was the first module I ever did in my vocational ICT course. Some students thought punching down keystone jacks and crimping RJ-45s was tedious, but that attention to physical layer standards opened doors for me at telecommunication firms.\n\nNever look down on foundational vocational skills. They build the intuition you need when troubleshooting complex routing loops and fiber attenuation!",
        'Information & Network Technology',
        'Career Insight',
        'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800'
    ]
];

$stmt = $pdo->prepare("INSERT INTO `posts` (`user_id`, `title`, `content`, `course`, `category`, `image_url`) VALUES (?, ?, ?, ?, ?, ?)");
foreach ($posts as $p) {
    $stmt->execute($p);
}

// Insert Likes
$likes = [
    [1, 5], // Amina likes Marcus's post
    [1, 6], // Jordan likes Marcus's post
    [1, 7], // Brian likes Marcus's post
    [2, 5], // Amina likes Elena's post
    [3, 6], // Jordan likes David's post
    [4, 7], // Brian likes Frank's post
    [5, 5], // Amina likes Sarah's post
];
$stmt = $pdo->prepare("INSERT INTO `post_likes` (`post_id`, `user_id`) VALUES (?, ?)");
foreach ($likes as $l) {
    $stmt->execute($l);
}

// Insert Comments
$comments = [
    [1, 5, "Thank you so much Mr. Marcus! We are currently working on inverter sizing in Workshop 3 and your post is so encouraging."],
    [1, 6, "Incredible milestone, congratulations Marcus! Great to see our vocational alumni leading big renewable projects."],
    [2, 5, "I will share this with the culinary students in my hostel, this advice on food waste and costing is golden."],
    [3, 6, "Spot on Mr. Kim. We just started our electronic injection diagnostics module and oscilloscopes really demystify sensor faults!"],
    [4, 7, "Mr. Frank, do you recommend practicing 6G with 7018 low-hydrogen electrodes directly or beginning on flat plates first?"]
];
$stmt = $pdo->prepare("INSERT INTO `post_comments` (`post_id`, `user_id`, `comment_text`) VALUES (?, ?, ?)");
foreach ($comments as $cm) {
    $stmt->execute($cm);
}

// Insert Mentorship Programs
$mentorships = [
    [
        1, // Marcus Vance
        'Solar PV Installation & Industrial Field Prep',
        'Electrical Installation & Renewable Energy',
        'Intensive hands-on mentorship program designed to bridge the gap between classroom theory and commercial renewable energy project commissioning.',
        'Hybrid (Practical site visits + remote 1-on-1)',
        '6 Weeks',
        4,
        'Week 1: Site survey & solar irradiance calculation. Week 2: Inverter sizing and MPPT selection. Week 3: Battery storage chemistry (Lithium vs AGM). Week 4: Safety, earthing & surge arrestors. Week 5: Practical wiring schematics. Week 6: Mock job interview & portfolio preparation.'
    ],
    [
        2, // Chef Elena Rostova
        'Culinary Craft, Menu Costing & Kitchen Leadership',
        'Culinary Arts & Hospitality Management',
        'Personalized mentorship covering commercial culinary standards, food safety audits, kitchen management, and launching artisan food ventures.',
        'In-Person Kitchen Shadowing & Weekend Reviews',
        '4 Weeks',
        3,
        'Recipe standardization, food cost formula mastery, inventory control, health inspection compliance, and presentation plating.'
    ],
    [
        3, // David Kim
        'Modern Automotive Diagnostics & EV Foundations',
        'Automotive Technology & Heavy Machinery',
        'One-on-one technical coaching focusing on mastering electronic scan tools, reading CAN-bus waveforms, and safety protocols for high-voltage hybrid vehicles.',
        'Bi-weekly Diagnostic Lab Sessions',
        '8 Weeks',
        4,
        'Digital storage oscilloscopes, interpreting live sensor PIDs, fuel injection timing, hybrid motor safety disconnect procedures.'
    ],
    [
        4, // Frank Miller
        'Industrial Pipe Welding & AWS Certification Preparation',
        'Welding & Metal Fabrication',
        'Direct mentorship for final-year students preparing for high-stakes certification bend tests, X-ray weld assessments, and structural steel jobs.',
        'Weekend Workshop Practical Coaching',
        '5 Weeks',
        3,
        'Joint preparation, torch angle control, heat input management, TIG walking-the-cup technique, and destructive testing analysis.'
    ]
];

$stmt = $pdo->prepare("
INSERT INTO `mentorship_programs` (
  `mentor_id`, `title`, `course`, `description`, `format`, `duration`, `max_slots`, `topics`
) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
");
foreach ($mentorships as $m) {
    $stmt->execute($m);
}

// Insert Mentorship Applications
$applications = [
    [
        1, // Program: Solar PV
        5, // Student: Amina Diallo
        1, // Mentor: Marcus Vance
        "Dear Mr. Marcus, I am a second-year electrical student eager to specialize in solar microgrids. I have completed domestic wiring with top marks and wish to learn real commercial inverter commissioning under your guidance.",
        "Year 2 - Advanced Certificate",
        "Mastering off-grid solar design and getting prepared for my upcoming industrial attachment.",
        "accepted",
        "Welcome aboard Amina! Please message me via WhatsApp so we can coordinate our first site visit this Saturday."
    ],
    [
        3, // Program: Automotive
        6, // Student: Jordan Lee
        3, // Mentor: David Kim
        "Hi Mr. Kim, I am passionate about diagnostic troubleshooting. I would be honored to join your CAN-bus and EV program to sharpen my electronic testing abilities.",
        "Final Year Diploma",
        "Becoming a certified diagnostic technician for modern hybrid vehicles.",
        "pending",
        NULL
    ]
];

$stmt = $pdo->prepare("
INSERT INTO `mentorship_applications` (
  `program_id`, `student_id`, `mentor_id`, `message`, `year_of_study`, `goals`, `status`, `feedback_note`
) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
");
foreach ($applications as $ap) {
    $stmt->execute($ap);
}

// Insert Internships
$internships = [
    [
        1, // Marcus Vance
        'VoltCraft Power Solutions',
        'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=400',
        'Junior Solar Installation Technician (Industrial Attachment)',
        'Electrical Installation & Renewable Energy',
        'attachment',
        'Industrial Area, Sector 4 (On-site)',
        'UGX 450,000 / month + Transport Allowance',
        "VoltCraft is seeking 2 motivated electrical trainees from our vocational institute for a 3-month industrial attachment on our upcoming 300kW commercial rooftop solar project. You will work directly under certified master electricians.",
        "1. Active student or recent graduate in Electrical Installation.\n2. Knowledge of basic safety protocols (PPE mandatory).\n3. Ability to read electrical single-line diagrams.\n4. Eagerness to work on physical site installations.",
        'careers@voltcraftpower.com',
        date('Y-m-d', strtotime('+30 days')),
        'active'
    ],
    [
        2, // Chef Elena Rostova
        'The Grand Horizon Bistro',
        'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400',
        'Pastry & Cold Kitchen Apprenticeship',
        'Culinary Arts & Hospitality Management',
        'apprenticeship',
        'Central Heights District',
        'UGX 500,000 / month + Staff Meals provided',
        "A fast-paced, high-standard culinary apprenticeship opportunity at one of the city's premier bistros. You will rotate through bakery, cold larder, and evening dessert service under executive chef supervision.",
        "1. Completed or pursuing diploma in Culinary Arts & Hospitality.\n2. Exceptional hygiene and timekeeping.\n3. Passion for artisan breads and plated desserts.",
        'kitchen@grandhorizonbistro.com',
        date('Y-m-d', strtotime('+21 days')),
        'active'
    ],
    [
        3, // David Kim
        'Precision Turbo & EV Garage',
        'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=400',
        'Automotive Diagnostic Trainee',
        'Automotive Technology & Heavy Machinery',
        'attachment',
        'Autopark Boulevard, Bay 12',
        'UGX 400,000 / month + Tool Allowance',
        "Hands-on training position for students looking to specialize in modern vehicle electronic diagnostics, EFI systems, and hybrid battery maintenance.",
        "1. Automotive technology student with good understanding of automotive electronics.\n2. Familiar with workshop safety and scan tools.\n3. Diligent, disciplined, and detail-oriented.",
        'recruitment@precisionturbogarage.com',
        date('Y-m-d', strtotime('+45 days')),
        'active'
    ],
    [
        4, // Frank Miller
        'Titan Industrial Works',
        'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=400',
        'Structural Fabrication & Welding Apprentice',
        'Welding & Metal Fabrication',
        'apprenticeship',
        'East Heavy Manufacturing Zone',
        'UGX 480,000 / month + Safety Gear provided',
        "Join our fabrication plant working on warehouse structural steel beams, storage silos, and custom agricultural machinery.",
        "1. Completed basic welding training (SMAW or MIG).\n2. Familiar with angle grinders, drill presses, and oxy-fuel cutting.\n3. Strong work ethic and commitment to zero-injury protocols.",
        'jobs@titanindustrialworks.com',
        date('Y-m-d', strtotime('+14 days')),
        'active'
    ]
];

$stmt = $pdo->prepare("
INSERT INTO `internships` (
  `poster_id`, `company_name`, `company_logo`, `title`, `course`,
  `internship_type`, `location`, `stipend`, `description`, `requirements`,
  `application_email_or_link`, `deadline`, `status`
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
");
foreach ($internships as $in) {
    $stmt->execute($in);
}

// Insert Internship Applications
$internshipApps = [
    [
        1, // VoltCraft Solar
        5, // Amina Diallo
        'Amina Diallo',
        'amina.diallo@student.portal',
        'I am enthusiastic about applying for this attachment. I have maintained a GPA of 4.8 in Electrical Installation and finished my domestic wiring practical assessment with distinction.',
        '+256771122334',
        'shortlisted'
    ],
    [
        3, // Precision Turbo
        6, // Jordan Lee
        'Jordan Lee',
        'jordan.lee@student.portal',
        'I am eager to contribute to Precision Turbo. I have hands-on experience in our school workshop servicing fuel injectors and braking systems.',
        '+256772233445',
        'submitted'
    ]
];

$stmt = $pdo->prepare("
INSERT INTO `internship_applications` (
  `internship_id`, `applicant_id`, `student_name`, `student_email`,
  `cover_letter`, `phone`, `status`
) VALUES (?, ?, ?, ?, ?, ?, ?)
");
foreach ($internshipApps as $ia) {
    $stmt->execute($ia);
}

// Insert Direct Messages (DM)
$messages = [
    [5, 1, "Hello Mr. Marcus! I have submitted my application for your solar mentorship program."],
    [1, 5, "Hello Amina! I reviewed your practical scores and I am very impressed. I accepted your application!"],
    [5, 1, "Thank you so much! What should I prepare before Saturday's site briefing?"],
    [1, 5, "Bring your safety boots and basic multimeter. I will send you the site coordinates via WhatsApp."]
];

$stmt = $pdo->prepare("INSERT INTO `messages` (`sender_id`, `receiver_id`, `message`) VALUES (?, ?, ?)");
foreach ($messages as $msg) {
    $stmt->execute($msg);
}

// Insert Notifications
$notifications = [
    [5, 'Mentorship Accepted!', 'Marcus Vance accepted your application for the Solar PV Installation program.', 'mentorship'],
    [5, 'Application Shortlisted', 'VoltCraft Power Solutions shortlisted your industrial attachment application.', 'internship'],
    [1, 'New Mentorship Applicant', 'Amina Diallo applied for your Solar PV Installation program.', 'mentorship'],
    [6, 'New Internship Posted', 'Precision Turbo & EV Garage posted a new Automotive Diagnostic Trainee role.', 'internship']
];

$stmt = $pdo->prepare("INSERT INTO `notifications` (`user_id`, `title`, `message`, `type`) VALUES (?, ?, ?, ?)");
foreach ($notifications as $notif) {
    $stmt->execute($notif);
}

echo "Database successfully seeded with realistic vocational data!\n";
echo "Default test accounts:\n";
echo "  Alumni: marcus.vance@alumni.portal (password: password123)\n";
echo "  Student: amina.diallo@student.portal (password: password123)\n";
