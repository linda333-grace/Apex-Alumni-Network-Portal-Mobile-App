# Apex Vocational Institute - Alumni Network Portal

A full-stack mobile application built with **React Native (Expo, JavaScript)** and a **PHP / MySQL (XAMPP)** backend. Designed specifically for vocational technical institutions to connect alumni graduates with current trainees through practical industry stories, mentorship programs, vocational internships, and direct communication via in-app Direct Messaging and WhatsApp.

---

### 1. Complete Authentication & Security Flow
- **Account Sign In**: Secure BCrypt authentication for alumni graduates and vocational students.
- **Password Recovery (Forgot Password)**: Full multi-step password reset workflow with institutional email verification, 6-digit recovery code generation, and password update.
- **Account Registration**: Complete registration for both *Alumni Graduates* and *Current Students* with dynamic course pickers, graduation year, employment credentials, study levels, and WhatsApp contacts.
- **Instant Test Portals**: One-tap demo account selector for rapid role-testing (Alumni vs Student dashboards).

### 2. Global Course Terminology
- Standardized strictly on **"Courses"** globally (no references to "trade").
- Pre-configured with 10 authentic vocational courses:
  - *Electrical Installation & Renewable Energy*
  - *Automotive Technology & Heavy Machinery*
  - *Plumbing & Pipefitting Technology*
  - *Welding & Metal Fabrication*
  - *Building & Civil Construction*
  - *Culinary Arts & Hospitality Management*
  - *Fashion Design & Garment Construction*
  - *Information & Network Technology*
  - *Cosmetology, Hairdressing & Beauty Therapy*
  - *Carpentry & Joinery*

### 3. Dual Role Dashboards & Portals
- **Alumni Portal**:
  - Dashboard with key metrics (Total Applicants, Active Mentorships, Posted Roles, Stories Shared).
  - Share Experience Posts (practical field advice, exam tips, tool recommendations).
  - Offer Mentorship Programs (format, duration, syllabus, max capacity).
  - Post Vocational Internships & Attachments (stipends, on-site duties, requirements).
  - Review Trainee Applicants (accept, decline, shortlist, with WhatsApp direct messaging).
- **Student Portal**:
  - Dashboard with application trackers and course-matched mentors.
  - Interactive Alumni Experience Feed (Like, Comment, Share).
  - Browse & 1-Click Apply for Mentorship Programs.
  - Browse & 1-Click Apply for Internships / Industrial Attachments.
  - Vocational Alumni Directory (filter by course, search skills/company, WhatsApp connect).
  - Direct Messaging (DM) with real-time conversations.

### 4. Professional UI & Zero-Emoji Presentation Standard
- Built with a curated, professional UI palette (Deep Navy `#0F172A`, Slate, Emerald `#10B981`, and Industrial Amber `#D97706`).
- 100% free of informal emojis — all visual cues and callouts use recommended `@expo/vector-icons` (Ionicons) for a sleek, production-grade appearance.
- Safe-area notch and status bar aware across all devices.

### 5. One-Tap WhatsApp & In-App Direct Messaging
- Instant native WhatsApp integration (`https://wa.me/...`) with pre-composed introduction messages.
- Full in-app threaded chat system with notifications.

---

## Getting Started

### Prerequisites
1. **XAMPP**: Ensure **Apache** and **MySQL** are running in the XAMPP Control Panel.
2. **Node.js**: Node 18+ (tested on Node v24).
3. **Expo Go**: Install the free **Expo Go** app from Google Play Store or Apple App Store on your mobile device.

---

### Step 1: Database Setup & Migration (Choose either Option A or Option B)

#### Option A: Direct SQL Import (phpMyAdmin or MySQL CLI)
Import the standalone `database.sql` file located in the project root:
- **phpMyAdmin**: Open `http://localhost/phpmyadmin/`, click **Import**, choose `database.sql`, and click **Go**.
- **MySQL Command Line**:
  ```bash
  C:\xampp\mysql\bin\mysql.exe -u root < database.sql
  ```

#### Option B: PHP Migration & Seeder Script
Run the automated PHP script:
```bash
C:\xampp\php\php.exe api/database/seed.php
```
Or open in your web browser:
```
http://localhost/alumni%20network%20portal%20app/mobile-app/api/database/seed.php
```

---

### Step 2: Start the Expo Mobile App
Run the following command in the project root:
```bash
npx expo start
```
Or to run with web support for browser preview:
```bash
npx expo start --web
```

---

### Step 3: Connect Your Mobile Phone (Expo Go)
1. Ensure your mobile phone is connected to the same Wi-Fi network as your computer.
2. Open the **Expo Go** app on your phone and scan the QR code displayed in your terminal.
3. The app will bundle and run directly on your phone!

> [!TIP]
> **Network connection**:
> Keep your phone and computer on the same Wi‑Fi network and allow Apache through the computer's firewall. The mobile app uses the Expo development host when available and falls back to the computer address configured in `src/services/api.js` (`ACTIVE_MACHINE_IP`). If you move the backend to another computer or network, update that value to the computer's current Wi‑Fi IPv4 address. Do not use `localhost` from a phone; it refers to the phone itself.

---

## Test Accounts (Bcrypt password: `password123`)

You can log in manually using the credentials below, or tap **"Instant Test Portals"** on the Login screen:

| Role | Name | Email | Vocational Course |
| :--- | :--- | :--- | :--- |
| **Alumni** | Marcus Vance | `marcus.vance@alumni.portal` | Electrical Installation & Renewable Energy |
| **Alumni** | Chef Elena Rostova | `elena.rostova@alumni.portal` | Culinary Arts & Hospitality Management |
| **Alumni** | David Kim | `david.kim@alumni.portal` | Automotive Technology & Heavy Machinery |
| **Alumni** | Frank Miller | `frank.miller@alumni.portal` | Welding & Metal Fabrication |
| **Student** | Amina Diallo | `amina.diallo@student.portal` | Electrical Installation & Renewable Energy |
| **Student** | Jordan Lee | `jordan.lee@student.portal` | Automotive Technology & Heavy Machinery |
| **Student** | Brian Ochieng | `brian.ochieng@student.portal` | Welding & Metal Fabrication |

---

## 📁 Project Structure

```
├── api/                               # PHP Backend (Apache XAMPP)
│   ├── config/db.php                  # PDO MySQL connection & CORS
│   ├── database/seed.php              # Database migration & seeder
│   ├── auth.php                       # Authentication & profiles
│   ├── courses.php                    # 10 Vocational Courses API
│   ├── posts.php                      # Experience feed, likes & comments
│   ├── mentorship.php                 # Mentorship programs & applications
│   ├── internships.php                # Internships & applications
│   ├── messages.php                   # Direct Messaging (DM)
│   ├── alumni.php                     # Alumni directory & WhatsApp
│   └── stats.php                      # Dashboard metrics
├── src/
│   ├── components/                    # Reusable UI components
│   ├── context/AuthContext.js         # State & session provider
│   ├── navigation/                    # Role-based Tab & Stack navigators
│   ├── screens/                       # Alumni, Student, and Shared screens
│   ├── services/api.js                # Central API client
│   └── theme/colors.js                # Design tokens & color palette
├── App.js                             # Root React Native component
└── package.json                       # Dependencies
```
