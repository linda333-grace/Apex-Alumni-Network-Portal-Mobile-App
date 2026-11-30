<?php
// api/alumni.php
require_once __DIR__ . '/config/db.php';

$course = trim($_GET['course'] ?? '');
$search = trim($_GET['search'] ?? '');
$availableOnly = isset($_GET['available_only']) ? intval($_GET['available_only']) : 0;

$sql = "
    SELECT u.id, u.name, u.email, u.role, u.course, u.institution, u.company, u.job_title,
           u.grad_year, u.bio, u.skills, u.avatar, u.phone, u.whatsapp, u.is_available_for_mentorship,
           (SELECT COUNT(*) FROM mentorship_programs mp WHERE mp.mentor_id = u.id) AS mentorship_programs_count,
           (SELECT COUNT(*) FROM posts p WHERE p.user_id = u.id) AS posts_count,
           (SELECT COUNT(*) FROM internships i WHERE i.poster_id = u.id AND i.status = 'active') AS active_internships_count
    FROM users u
    WHERE u.role = 'alumni'
";

$params = [];
if ($course) {
    $sql .= " AND u.course = ?";
    $params[] = $course;
}
if ($availableOnly) {
    $sql .= " AND u.is_available_for_mentorship = 1";
}
if ($search) {
    $sql .= " AND (u.name LIKE ? OR u.skills LIKE ? OR u.company LIKE ? OR u.job_title LIKE ?)";
    $params[] = "%$search%";
    $params[] = "%$search%";
    $params[] = "%$search%";
    $params[] = "%$search%";
}

$sql .= " ORDER BY u.is_available_for_mentorship DESC, u.name ASC";

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$alumni = $stmt->fetchAll();

jsonResponse([
    'success' => true,
    'alumni' => $alumni
]);
