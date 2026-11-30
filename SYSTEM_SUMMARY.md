# Apex Alumni Network Portal - Mobile App Summary

## What the system does

The mobile app connects vocational students with alumni. It provides two account types:

- **Students** can read experience posts, find and apply for mentorship or internships, browse alumni, and send messages.
- **Alumni** can share posts, create mentorship or internship opportunities, review applications, and communicate with students.

## How the system works

1. A user signs in, registers, uses a demo account, or resets a password.
2. The app keeps the signed-in account and restores it when the app is reopened.
3. The app identifies the account as either alumni or student.
4. It opens the matching dashboard and navigation.
5. The app sends requests to PHP API files through the mobile API service.
6. The PHP API reads or changes data in the MySQL database.
7. Results are shown on the relevant screen, and notifications are refreshed periodically.

The main flow is:

```text
Expo mobile app -> React Native screens -> src/services/api.js
-> mobile-app/api -> mobile_alumni_network_portal MySQL database
```

## Main features

### Authentication

- Login, registration, and password recovery
- Student and alumni roles
- One-tap demo accounts
- Profile and password changes
- Saved mobile session

### Student portal

- Dashboard and application tracking
- Alumni experience feed with likes and comments
- Mentorship and internship browsing
- Mentorship and internship applications
- Alumni directory and course filters
- In-app messages and profile

### Alumni portal

- Dashboard with application and activity summaries
- Experience post creation
- Mentorship and internship creation
- Applicant review and status updates
- Direct messages and profile management

## Mobile structure

- `App.js` starts the app and authentication provider.
- `src/context/AuthContext.js` manages login sessions and notifications.
- `src/navigation/` chooses the correct screens for each role.
- `src/screens/` contains the user-facing mobile screens.
- `src/components/` contains reusable interface elements.
- `src/services/api.js` connects the app to the PHP backend.
- `src/services/storage.js` saves local session and server settings.
- `src/theme/colors.js` contains the shared visual colors.

## Database and backend

The backend is stored in `api/` and runs under XAMPP Apache and MySQL. It is independent from the web app and uses the `mobile_alumni_network_portal` database.

The database can be created with `database.sql` or `api/database/seed.php`.

## Running the mobile app

1. Start Apache and MySQL in XAMPP.
2. Initialize `mobile_alumni_network_portal` using `database.sql`.
3. Run `npm install`.
4. Run `npx expo start`.
5. Open it in Expo Go or run it as a web app.

The phone and computer should use the same network. Update `ACTIVE_MACHINE_IP` in `src/services/api.js` if the phone cannot reach the backend.
