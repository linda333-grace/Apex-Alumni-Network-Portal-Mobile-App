<?php
// api/internships.php
require_once __DIR__ . '/config/db.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? ($_POST['action'] ?? '');
$data = getJsonInput();

if ($method === 'GET') {
    // 1. Get Applications
    if ($action === 'applications') {
        $internshipId = intval($_GET['internship_id'] ?? 0);
        $applicantId = intval($_GET['applicant_id'] ?? 0);
        $posterId = intval($_GET['poster_id'] ?? 0);

        if ($internshipId > 0) {
            $stmt = $pdo->prepare("
                SELECT ia.*, u.course AS student_course, u.avatar AS student_avatar, u.current_level AS student_level, i.title AS internship_title
                FROM internship_applications ia
                JOIN users u ON ia.applicant_id = u.id
                JOIN internships i ON ia.internship_id = i.id
                WHERE ia.internship_id = ?
                ORDER BY ia.applied_at DESC
            ");
            $stmt->execute([$internshipId]);
        } elseif ($posterId > 0) {
            $stmt = $pdo->prepare("
                SELECT ia.*, u.course AS student_course, u.avatar AS student_avatar, u.current_level AS student_level, i.title AS internship_title, i.company_name
                FROM internship_applications ia
                JOIN users u ON ia.applicant_id = u.id
                JOIN internships i ON ia.internship_id = i.id
                WHERE i.poster_id = ?
                ORDER BY ia.applied_at DESC
            ");
            $stmt->execute([$posterId]);
        } else {
            $stmt = $pdo->prepare("
                SELECT ia.*, i.title AS internship_title, i.company_name, i.location, i.course AS internship_course, i.stipend, i.deadline,
                       u.name AS poster_name, u.whatsapp AS poster_whatsapp
                FROM internship_applications ia
                JOIN internships i ON ia.internship_id = i.id
                JOIN users u ON i.poster_id = u.id
                WHERE ia.applicant_id = ?
                ORDER BY ia.applied_at DESC
            ");
            $stmt->execute([$applicantId]);
        }

        $applications = $stmt->fetchAll();
        jsonResponse([
            'success' => true,
            'applications' => $applications
        ]);
    }

    // 2. List Internships
    $course = trim($_GET['course'] ?? '');
    $posterId = intval($_GET['poster_id'] ?? 0);
    $studentId = intval($_GET['student_id'] ?? 0);

    $sql = "
        SELECT i.*,
               u.name AS poster_name,
               u.email AS poster_email,
               u.company AS poster_company,
               u.job_title AS poster_job_title,
               u.avatar AS poster_avatar,
               u.whatsapp AS poster_whatsapp,
               (SELECT COUNT(*) FROM internship_applications ia WHERE ia.internship_id = i.id) AS applications_count,
               " . ($studentId > 0 ? "(SELECT ia.status FROM internship_applications ia WHERE ia.internship_id = i.id AND ia.applicant_id = $studentId LIMIT 1)" : "NULL") . " AS my_application_status
        FROM internships i
        JOIN users u ON i.poster_id = u.id
        WHERE i.status = 'active'
    ";

    $params = [];
    if ($course) {
        $sql .= " AND i.course = ?";
        $params[] = $course;
    }
    if ($posterId > 0) {
        $sql .= " AND i.poster_id = ?";
        $params[] = $posterId;
    }

    $sql .= " ORDER BY i.created_at DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $internships = $stmt->fetchAll();

    jsonResponse([
        'success' => true,
        'internships' => $internships
    ]);
}

if ($method === 'POST') {
    $action = $data['action'] ?? $action;

    // Create Internship (Alumni)
    if ($action === 'create') {
        $posterId = intval($data['poster_id'] ?? 0);
        $companyName = trim($data['company_name'] ?? '');
        $companyLogo = trim($data['company_logo'] ?? '');
        $title = trim($data['title'] ?? '');
        $course = trim($data['course'] ?? '');
        $internshipType = trim($data['internship_type'] ?? 'attachment');
        $location = trim($data['location'] ?? '');
        $stipend = trim($data['stipend'] ?? 'Paid Allowance');
        $description = trim($data['description'] ?? '');
        $requirements = trim($data['requirements'] ?? '');
        $appContact = trim($data['application_email_or_link'] ?? '');
        $deadline = trim($data['deadline'] ?? date('Y-m-d', strtotime('+30 days')));

        if (!$posterId || !$companyName || !$title || !$course || !$description) {
            jsonResponse(['success' => false, 'error' => 'Poster ID, company, title, course, and description are required.'], 400);
        }

        $stmt = $pdo->prepare("
            INSERT INTO internships (
                poster_id, company_name, company_logo, title, course,
                internship_type, location, stipend, description, requirements,
                application_email_or_link, deadline, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')
        ");
        $stmt->execute([
            $posterId, $companyName, $companyLogo ?: null, $title, $course,
            $internshipType, $location, $stipend, $description, $requirements,
            $appContact, $deadline
        ]);
        $newId = $pdo->lastInsertId();

        jsonResponse([
            'success' => true,
            'message' => 'Internship posted successfully',
            'internship_id' => $newId
        ], 201);
    }

    // Apply for Internship (Student)
    if ($action === 'apply') {
        $internshipId = intval($data['internship_id'] ?? 0);
        $applicantId = intval($data['applicant_id'] ?? 0);
        $studentName = trim($data['student_name'] ?? '');
        $studentEmail = trim($data['student_email'] ?? '');
        $coverLetter = trim($data['cover_letter'] ?? '');
        $phone = trim($data['phone'] ?? '');

        if (!$internshipId || !$applicantId) {
            jsonResponse(['success' => false, 'error' => 'Internship ID and Applicant ID are required.'], 400);
        }

        // Get student info if not passed
        if (!$studentName || !$studentEmail) {
            $uStmt = $pdo->prepare("SELECT name, email, phone FROM users WHERE id = ?");
            $uStmt->execute([$applicantId]);
            $u = $uStmt->fetch();
            if ($u) {
                $studentName = $studentName ?: $u['name'];
                $studentEmail = $studentEmail ?: $u['email'];
                $phone = $phone ?: $u['phone'];
            }
        }

        // Check if already applied
        $check = $pdo->prepare("SELECT id FROM internship_applications WHERE internship_id = ? AND applicant_id = ?");
        $check->execute([$internshipId, $applicantId]);
        if ($check->fetch()) {
            jsonResponse(['success' => false, 'error' => 'You have already applied for this internship opportunity.'], 409);
        }

        $stmt = $pdo->prepare("
            INSERT INTO internship_applications (internship_id, applicant_id, student_name, student_email, cover_letter, phone, status)
            VALUES (?, ?, ?, ?, ?, ?, 'submitted')
        ");
        $stmt->execute([$internshipId, $applicantId, $studentName, $studentEmail, $coverLetter, $phone]);
        $newId = $pdo->lastInsertId();

        // Notify poster
        $iStmt = $pdo->prepare("SELECT poster_id, title, company_name FROM internships WHERE id = ?");
        $iStmt->execute([$internshipId]);
        $intern = $iStmt->fetch();
        if ($intern) {
            $nStmt = $pdo->prepare("INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'internship')");
            $nStmt->execute([$intern['poster_id'], 'New Internship Application', "$studentName applied for '{$intern['title']}' at {$intern['company_name']}."]);
        }

        jsonResponse([
            'success' => true,
            'message' => 'Application submitted successfully',
            'application_id' => $newId
        ], 201);
    }

    // Update Status (Alumni: shortlisted, accepted, rejected)
    if ($action === 'update_status') {
        $appId = intval($data['application_id'] ?? 0);
        $status = trim($data['status'] ?? '');

        if (!$appId || !in_array($status, ['submitted', 'reviewed', 'shortlisted', 'accepted', 'rejected'])) {
            jsonResponse(['success' => false, 'error' => 'Valid application ID and status are required.'], 400);
        }

        $stmt = $pdo->prepare("UPDATE internship_applications SET status = ? WHERE id = ?");
        $stmt->execute([$status, $appId]);

        // Notify applicant
        $infoStmt = $pdo->prepare("
            SELECT ia.applicant_id, i.title, i.company_name
            FROM internship_applications ia
            JOIN internships i ON ia.internship_id = i.id
            WHERE ia.id = ?
        ");
        $infoStmt->execute([$appId]);
        $info = $infoStmt->fetch();
        if ($info) {
            $nStmt = $pdo->prepare("INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'internship')");
            $nStmt->execute([$info['applicant_id'], 'Internship Application Updated', "Your application for '{$info['title']}' at {$info['company_name']} has been updated to " . strtoupper($status) . "."]);
        }

        jsonResponse([
            'success' => true,
            'message' => "Application status updated to $status"
        ]);
    }

    // Delete Internship (Poster only)
    if ($action === 'delete') {
        $internshipId = intval($data['internship_id'] ?? 0);
        $posterId = intval($data['poster_id'] ?? 0);

        if (!$internshipId || !$posterId) {
            jsonResponse(['success' => false, 'error' => 'Internship ID and Poster ID are required.'], 400);
        }

        $check = $pdo->prepare("SELECT id FROM internships WHERE id = ? AND poster_id = ?");
        $check->execute([$internshipId, $posterId]);
        if (!$check->fetch()) {
            jsonResponse(['success' => false, 'error' => 'Internship not found or you are not authorized to delete it.'], 403);
        }

        $del = $pdo->prepare("DELETE FROM internships WHERE id = ?");
        $del->execute([$internshipId]);

        jsonResponse(['success' => true, 'message' => 'Internship listing deleted successfully.']);
    }

    // Toggle Internship Status (Active / Closed)
    if ($action === 'toggle_status') {
        $internshipId = intval($data['internship_id'] ?? 0);
        $posterId = intval($data['poster_id'] ?? 0);
        $newStatus = trim($data['status'] ?? 'closed');

        if (!$internshipId || !$posterId || !in_array($newStatus, ['active', 'closed'])) {
            jsonResponse(['success' => false, 'error' => 'Valid internship ID, poster ID, and status are required.'], 400);
        }

        $stmt = $pdo->prepare("UPDATE internships SET status = ? WHERE id = ? AND poster_id = ?");
        $stmt->execute([$newStatus, $internshipId, $posterId]);

        jsonResponse(['success' => true, 'message' => "Internship status updated to $newStatus."]);
    }
}

jsonResponse(['success' => false, 'error' => 'Unsupported method'], 405);
