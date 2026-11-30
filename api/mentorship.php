<?php
// api/mentorship.php
require_once __DIR__ . '/config/db.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? ($_POST['action'] ?? '');
$data = getJsonInput();

if ($method === 'GET') {
    // 1. Get Applications
    if ($action === 'applications') {
        $userId = intval($_GET['user_id'] ?? 0);
        $role = trim($_GET['role'] ?? 'student');

        if (!$userId) {
            jsonResponse(['success' => false, 'error' => 'User ID is required.'], 400);
        }

        if ($role === 'alumni') {
            // Programs created by this alumni
            $stmt = $pdo->prepare("
                SELECT ma.*,
                       mp.title AS program_title,
                       mp.course AS program_course,
                       u.name AS student_name,
                       u.email AS student_email,
                       u.avatar AS student_avatar,
                       u.current_level AS student_level,
                       u.phone AS student_phone,
                       u.whatsapp AS student_whatsapp
                FROM mentorship_applications ma
                JOIN mentorship_programs mp ON ma.program_id = mp.id
                JOIN users u ON ma.student_id = u.id
                WHERE ma.mentor_id = ?
                ORDER BY ma.created_at DESC
            ");
            $stmt->execute([$userId]);
        } else {
            // Applications submitted by this student
            $stmt = $pdo->prepare("
                SELECT ma.*,
                       mp.title AS program_title,
                       mp.course AS program_course,
                       mp.duration AS program_duration,
                       mp.format AS program_format,
                       m.name AS mentor_name,
                       m.company AS mentor_company,
                       m.job_title AS mentor_job_title,
                       m.avatar AS mentor_avatar,
                       m.whatsapp AS mentor_whatsapp,
                       m.phone AS mentor_phone
                FROM mentorship_applications ma
                JOIN mentorship_programs mp ON ma.program_id = mp.id
                JOIN users m ON ma.mentor_id = m.id
                WHERE ma.student_id = ?
                ORDER BY ma.created_at DESC
            ");
            $stmt->execute([$userId]);
        }

        $applications = $stmt->fetchAll();
        jsonResponse([
            'success' => true,
            'applications' => $applications
        ]);
    }

    // 2. List Mentorship Programs
    $course = trim($_GET['course'] ?? '');
    $mentorId = intval($_GET['mentor_id'] ?? 0);
    $studentId = intval($_GET['student_id'] ?? 0);

    $sql = "
        SELECT mp.*,
               u.name AS mentor_name,
               u.email AS mentor_email,
               u.company AS mentor_company,
               u.job_title AS mentor_job_title,
               u.bio AS mentor_bio,
               u.avatar AS mentor_avatar,
               u.whatsapp AS mentor_whatsapp,
               u.phone AS mentor_phone,
               u.is_available_for_mentorship,
               (SELECT COUNT(*) FROM mentorship_applications ma WHERE ma.program_id = mp.id AND ma.status = 'accepted') AS accepted_mentees_count,
               (SELECT COUNT(*) FROM mentorship_applications ma WHERE ma.program_id = mp.id) AS total_applications_count,
               " . ($studentId > 0 ? "(SELECT ma.status FROM mentorship_applications ma WHERE ma.program_id = mp.id AND ma.student_id = $studentId LIMIT 1)" : "NULL") . " AS my_application_status
        FROM mentorship_programs mp
        JOIN users u ON mp.mentor_id = u.id
        WHERE 1=1
    ";

    $params = [];
    if ($course) {
        $sql .= " AND mp.course = ?";
        $params[] = $course;
    }
    if ($mentorId > 0) {
        $sql .= " AND mp.mentor_id = ?";
        $params[] = $mentorId;
    }

    $sql .= " ORDER BY mp.created_at DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $programs = $stmt->fetchAll();

    jsonResponse([
        'success' => true,
        'programs' => $programs
    ]);
}

if ($method === 'POST') {
    $action = $data['action'] ?? $action;

    // Create Program (Alumni)
    if ($action === 'create') {
        $mentorId = intval($data['mentor_id'] ?? 0);
        $title = trim($data['title'] ?? '');
        $course = trim($data['course'] ?? '');
        $description = trim($data['description'] ?? '');
        $format = trim($data['format'] ?? 'Hybrid / Practical');
        $duration = trim($data['duration'] ?? '6 Weeks');
        $maxSlots = intval($data['max_slots'] ?? 3);
        $topics = trim($data['topics'] ?? '');

        if (!$mentorId || !$title || !$course || !$description) {
            jsonResponse(['success' => false, 'error' => 'Title, course, description, and mentor ID are required.'], 400);
        }

        $stmt = $pdo->prepare("
            INSERT INTO mentorship_programs (mentor_id, title, course, description, format, duration, max_slots, topics)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([$mentorId, $title, $course, $description, $format, $duration, $maxSlots, $topics]);
        $newId = $pdo->lastInsertId();

        jsonResponse([
            'success' => true,
            'message' => 'Mentorship program created successfully',
            'program_id' => $newId
        ], 201);
    }

    // Apply for Program (Student)
    if ($action === 'apply') {
        $programId = intval($data['program_id'] ?? 0);
        $studentId = intval($data['student_id'] ?? 0);
        $message = trim($data['message'] ?? '');
        $yearOfStudy = trim($data['year_of_study'] ?? '');
        $goals = trim($data['goals'] ?? '');

        if (!$programId || !$studentId || !$message) {
            jsonResponse(['success' => false, 'error' => 'Program ID, student ID, and message are required.'], 400);
        }

        // Get mentor ID from program
        $pStmt = $pdo->prepare("SELECT mentor_id, title FROM mentorship_programs WHERE id = ?");
        $pStmt->execute([$programId]);
        $prog = $pStmt->fetch();
        if (!$prog) {
            jsonResponse(['success' => false, 'error' => 'Mentorship program not found.'], 404);
        }

        // Check if student already applied
        $check = $pdo->prepare("SELECT id FROM mentorship_applications WHERE program_id = ? AND student_id = ?");
        $check->execute([$programId, $studentId]);
        if ($check->fetch()) {
            jsonResponse(['success' => false, 'error' => 'You have already applied for this mentorship program.'], 409);
        }

        $stmt = $pdo->prepare("
            INSERT INTO mentorship_applications (program_id, student_id, mentor_id, message, year_of_study, goals, status)
            VALUES (?, ?, ?, ?, ?, ?, 'pending')
        ");
        $stmt->execute([$programId, $studentId, $prog['mentor_id'], $message, $yearOfStudy, $goals]);
        $newId = $pdo->lastInsertId();

        // Notify mentor
        $sStmt = $pdo->prepare("SELECT name FROM users WHERE id = ?");
        $sStmt->execute([$studentId]);
        $student = $sStmt->fetch();
        $studentName = $student ? $student['name'] : 'A student';

        $nStmt = $pdo->prepare("INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'mentorship')");
        $nStmt->execute([$prog['mentor_id'], 'New Mentorship Application', "$studentName applied for your '{$prog['title']}' program."]);

        jsonResponse([
            'success' => true,
            'message' => 'Application submitted successfully',
            'application_id' => $newId
        ], 201);
    }

    // Update Application Status (Alumni: Accept / Decline / Complete)
    if ($action === 'update_status') {
        $applicationId = intval($data['application_id'] ?? 0);
        $status = trim($data['status'] ?? '');
        $feedbackNote = trim($data['feedback_note'] ?? '');

        if (!$applicationId || !in_array($status, ['accepted', 'declined', 'completed'])) {
            jsonResponse(['success' => false, 'error' => 'Valid application ID and status are required.'], 400);
        }

        $stmt = $pdo->prepare("
            UPDATE mentorship_applications 
            SET status = ?, feedback_note = ? 
            WHERE id = ?
        ");
        $stmt->execute([$status, $feedbackNote ?: null, $applicationId]);

        // Get details to notify student
        $infoStmt = $pdo->prepare("
            SELECT ma.student_id, mp.title AS program_title, u.name AS mentor_name
            FROM mentorship_applications ma
            JOIN mentorship_programs mp ON ma.program_id = mp.id
            JOIN users u ON ma.mentor_id = u.id
            WHERE ma.id = ?
        ");
        $infoStmt->execute([$applicationId]);
        $info = $infoStmt->fetch();

        if ($info) {
            $notifTitle = $status === 'accepted' ? 'Mentorship Accepted!' : ($status === 'declined' ? 'Mentorship Update' : 'Mentorship Completed');
            $notifMsg = "{$info['mentor_name']} updated your application for '{$info['program_title']}' to " . strtoupper($status) . ".";
            if ($feedbackNote) {
                $notifMsg .= " Note: $feedbackNote";
            }

            $nStmt = $pdo->prepare("INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'mentorship')");
            $nStmt->execute([$info['student_id'], $notifTitle, $notifMsg]);
        }

        jsonResponse([
            'success' => true,
            'message' => "Application status updated to $status"
        ]);
    }

    // Delete Mentorship Program (Mentor only)
    if ($action === 'delete') {
        $programId = intval($data['program_id'] ?? 0);
        $mentorId = intval($data['mentor_id'] ?? 0);

        if (!$programId || !$mentorId) {
            jsonResponse(['success' => false, 'error' => 'Program ID and Mentor ID are required.'], 400);
        }

        $check = $pdo->prepare("SELECT id FROM mentorship_programs WHERE id = ? AND mentor_id = ?");
        $check->execute([$programId, $mentorId]);
        if (!$check->fetch()) {
            jsonResponse(['success' => false, 'error' => 'Program not found or you are not authorized to delete it.'], 403);
        }

        $del = $pdo->prepare("DELETE FROM mentorship_programs WHERE id = ?");
        $del->execute([$programId]);

        jsonResponse(['success' => true, 'message' => 'Mentorship program deleted successfully.']);
    }
}

jsonResponse(['success' => false, 'error' => 'Unsupported method'], 405);
