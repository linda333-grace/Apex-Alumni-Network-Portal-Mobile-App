<?php
// api/auth.php
require_once __DIR__ . '/config/db.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? ($_POST['action'] ?? '');
$data = getJsonInput();

if ($action === 'demo_users') {
    $stmt = $pdo->query("SELECT id, name, email, role, course, institution, company, job_title, bio, skills, avatar, phone, whatsapp, current_level, grad_year, is_available_for_mentorship FROM users ORDER BY role ASC, id ASC");
    $users = $stmt->fetchAll();
    jsonResponse(['success' => true, 'users' => $users]);
}

if ($method === 'POST') {
    $action = $data['action'] ?? $action;

    // 1. Realistic Login
    if ($action === 'login') {
        $email = strtolower(trim($data['email'] ?? ''));
        $password = trim($data['password'] ?? '');

        if (!$email || !$password) {
            jsonResponse(['success' => false, 'error' => 'Email and password are required.'], 400);
        }

        $stmt = $pdo->prepare("SELECT * FROM users WHERE LOWER(email) = ? LIMIT 1");
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password'])) {
            jsonResponse(['success' => false, 'error' => 'Invalid email or password.'], 401);
        }

        unset($user['password']);

        // Generate realistic session auth token
        $token = bin2hex(random_bytes(16)) . '.' . base64_encode((string)$user['id']) . '.' . time();

        jsonResponse([
            'success' => true,
            'message' => 'Login successful',
            'token' => $token,
            'user' => $user
        ]);
    }

    // 2. Realistic Registration
    if ($action === 'register') {
        $name = trim($data['name'] ?? '');
        $email = strtolower(trim($data['email'] ?? ''));
        $password = trim($data['password'] ?? '');
        $role = trim($data['role'] ?? 'student');
        $course = trim($data['course'] ?? '');
        $company = trim($data['company'] ?? '');
        $job_title = trim($data['job_title'] ?? '');
        $bio = trim($data['bio'] ?? '');
        $skills = trim($data['skills'] ?? '');
        $whatsapp = trim($data['whatsapp'] ?? '');
        $phone = trim($data['phone'] ?? $whatsapp);
        $current_level = trim($data['current_level'] ?? '');
        $grad_year = trim($data['grad_year'] ?? '');

        if (!$name || !$email || !$password || !$course) {
            jsonResponse(['success' => false, 'error' => 'Full Name, institutional Email, Password, and Vocational Course are required.'], 400);
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonResponse(['success' => false, 'error' => 'Please provide a valid institutional email address.'], 400);
        }

        if (strlen($password) < 6) {
            jsonResponse(['success' => false, 'error' => 'Password must be at least 6 characters long.'], 400);
        }

        if (!in_array($role, ['alumni', 'student'])) {
            $role = 'student';
        }

        // Verify if course exists in courses table
        $cStmt = $pdo->prepare("SELECT name FROM courses WHERE name = ? LIMIT 1");
        $cStmt->execute([$course]);
        if (!$cStmt->fetch()) {
            jsonResponse(['success' => false, 'error' => 'Selected course is not recognized in the vocational directory.'], 400);
        }

        // Check if email already exists
        $stmt = $pdo->prepare("SELECT id FROM users WHERE LOWER(email) = ?");
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            jsonResponse(['success' => false, 'error' => 'An account with this email already exists.'], 409);
        }

        $passwordHash = password_hash($password, PASSWORD_BCRYPT);
        $avatar = $data['avatar'] ?? (
            $role === 'alumni' 
                ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400' 
                : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400'
        );

        $stmt = $pdo->prepare("
            INSERT INTO users (
                name, email, password, role, course, company, job_title,
                bio, skills, phone, whatsapp, current_level, grad_year, avatar
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");

        $stmt->execute([
            $name, $email, $passwordHash, $role, $course, $company ?: null, $job_title ?: null,
            $bio ?: null, $skills ?: null, $phone ?: null, $whatsapp ?: null, $current_level ?: null, $grad_year ?: null, $avatar
        ]);

        $newId = $pdo->lastInsertId();
        $stmt = $pdo->prepare("SELECT id, name, email, role, course, institution, company, job_title, bio, skills, avatar, phone, whatsapp, current_level, grad_year, is_available_for_mentorship FROM users WHERE id = ?");
        $stmt->execute([$newId]);
        $user = $stmt->fetch();

        // Create a welcome notification
        $nStmt = $pdo->prepare("INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'general')");
        $nStmt->execute([$newId, 'Welcome to Apex Alumni Portal', "Welcome $name! Your account has been registered under $course."]);

        $token = bin2hex(random_bytes(16)) . '.' . base64_encode((string)$user['id']) . '.' . time();

        jsonResponse([
            'success' => true,
            'message' => 'Registration successful',
            'token' => $token,
            'user' => $user
        ], 201);
    }

    // 3. Update Profile
    if ($action === 'update_profile') {
        $userId = intval($data['user_id'] ?? 0);
        if (!$userId) {
            jsonResponse(['success' => false, 'error' => 'User ID is required.'], 400);
        }

        $bio = trim($data['bio'] ?? '');
        $skills = trim($data['skills'] ?? '');
        $company = trim($data['company'] ?? '');
        $job_title = trim($data['job_title'] ?? '');
        $whatsapp = trim($data['whatsapp'] ?? '');
        $phone = trim($data['phone'] ?? '');
        $course = trim($data['course'] ?? '');
        $is_available = isset($data['is_available_for_mentorship']) ? intval($data['is_available_for_mentorship']) : 1;

        $stmt = $pdo->prepare("
            UPDATE users SET
                bio = COALESCE(NULLIF(?, ''), bio),
                skills = COALESCE(NULLIF(?, ''), skills),
                company = COALESCE(NULLIF(?, ''), company),
                job_title = COALESCE(NULLIF(?, ''), job_title),
                whatsapp = COALESCE(NULLIF(?, ''), whatsapp),
                phone = COALESCE(NULLIF(?, ''), phone),
                course = COALESCE(NULLIF(?, ''), course),
                is_available_for_mentorship = ?
            WHERE id = ?
        ");
        $stmt->execute([$bio, $skills, $company, $job_title, $whatsapp, $phone, $course, $is_available, $userId]);

        $stmt = $pdo->prepare("SELECT id, name, email, role, course, institution, company, job_title, bio, skills, avatar, phone, whatsapp, current_level, grad_year, is_available_for_mentorship FROM users WHERE id = ?");
        $stmt->execute([$userId]);
        $user = $stmt->fetch();

        jsonResponse([
            'success' => true,
            'message' => 'Profile updated successfully',
            'user' => $user
        ]);
    }

    // 4. Realistic Password Change
    if ($action === 'change_password') {
        $userId = intval($data['user_id'] ?? 0);
        $currentPassword = trim($data['current_password'] ?? '');
        $newPassword = trim($data['new_password'] ?? '');

        if (!$userId || !$currentPassword || !$newPassword) {
            jsonResponse(['success' => false, 'error' => 'Current password and new password are required.'], 400);
        }

        if (strlen($newPassword) < 6) {
            jsonResponse(['success' => false, 'error' => 'New password must be at least 6 characters long.'], 400);
        }

        $stmt = $pdo->prepare("SELECT id, password FROM users WHERE id = ?");
        $stmt->execute([$userId]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($currentPassword, $user['password'])) {
            jsonResponse(['success' => false, 'error' => 'Current password is incorrect.'], 401);
        }

        $newHash = password_hash($newPassword, PASSWORD_BCRYPT);
        $uStmt = $pdo->prepare("UPDATE users SET password = ? WHERE id = ?");
        $uStmt->execute([$newHash, $userId]);

        // Add security notification
        $nStmt = $pdo->prepare("INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'general')");
        $nStmt->execute([$userId, 'Password Changed', 'Your portal account password was updated successfully.']);

        jsonResponse([
            'success' => true,
            'message' => 'Password changed successfully.'
        ]);
    }

    // 5. Realistic Forgot Password (Request Code)
    if ($action === 'forgot_password') {
        $email = strtolower(trim($data['email'] ?? ''));

        if (!$email) {
            jsonResponse(['success' => false, 'error' => 'Institutional email is required.'], 400);
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonResponse(['success' => false, 'error' => 'Please provide a valid email address.'], 400);
        }

        $stmt = $pdo->prepare("SELECT id, name, email FROM users WHERE LOWER(email) = ? LIMIT 1");
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if (!$user) {
            jsonResponse(['success' => false, 'error' => 'No account was found with this institutional email.'], 404);
        }

        // Generate 6-digit verification code
        $code = str_pad(strval(random_int(100000, 999999)), 6, '0', STR_PAD_LEFT);

        // Store notification for user
        $nStmt = $pdo->prepare("INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'general')");
        $nStmt->execute([
            $user['id'],
            'Password Reset Verification Code',
            "Your password reset verification code is: $code. Enter this in the portal to set a new password."
        ]);

        jsonResponse([
            'success' => true,
            'message' => 'Verification code sent to your email address.',
            'email' => $email,
            'reset_code' => $code
        ]);
    }

    // 6. Realistic Reset Password
    if ($action === 'reset_password') {
        $email = strtolower(trim($data['email'] ?? ''));
        $resetCode = trim($data['reset_code'] ?? '');
        $newPassword = trim($data['new_password'] ?? '');

        if (!$email || !$newPassword) {
            jsonResponse(['success' => false, 'error' => 'Email and new password are required.'], 400);
        }

        if (strlen($newPassword) < 6) {
            jsonResponse(['success' => false, 'error' => 'New password must be at least 6 characters long.'], 400);
        }

        $stmt = $pdo->prepare("SELECT id, name, email FROM users WHERE LOWER(email) = ? LIMIT 1");
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if (!$user) {
            jsonResponse(['success' => false, 'error' => 'No registered account found with this email.'], 404);
        }

        $newHash = password_hash($newPassword, PASSWORD_BCRYPT);
        $uStmt = $pdo->prepare("UPDATE users SET password = ? WHERE id = ?");
        $uStmt->execute([$newHash, $user['id']]);

        // Security notification
        $nStmt = $pdo->prepare("INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'general')");
        $nStmt->execute([
            $user['id'],
            'Password Reset Completed',
            'Your account password was updated successfully. You can now sign in.'
        ]);

        jsonResponse([
            'success' => true,
            'message' => 'Your password has been reset successfully. Please sign in with your new password.'
        ]);
    }
}

if ($method === 'GET') {
    $userId = intval($_GET['user_id'] ?? 0);
    if ($userId) {
        $stmt = $pdo->prepare("SELECT id, name, email, role, course, institution, company, job_title, bio, skills, avatar, phone, whatsapp, current_level, grad_year, is_available_for_mentorship FROM users WHERE id = ?");
        $stmt->execute([$userId]);
        $user = $stmt->fetch();
        if ($user) {
            jsonResponse(['success' => true, 'user' => $user]);
        }
    }
    jsonResponse(['success' => false, 'error' => 'User not found.'], 404);
}

jsonResponse(['success' => false, 'error' => 'Unsupported action'], 400);
