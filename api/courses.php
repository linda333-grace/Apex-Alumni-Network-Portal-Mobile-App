<?php
// api/courses.php
require_once __DIR__ . '/config/db.php';

$stmt = $pdo->query("
    SELECT c.*, 
           (SELECT COUNT(*) FROM users u WHERE u.course = c.name AND u.role = 'alumni') AS alumni_count,
           (SELECT COUNT(*) FROM users u WHERE u.course = c.name AND u.role = 'student') AS student_count,
           (SELECT COUNT(*) FROM internships i WHERE i.course = c.name AND i.status = 'active') AS internship_count,
           (SELECT COUNT(*) FROM mentorship_programs m WHERE m.course = c.name) AS mentorship_count
    FROM courses c
    ORDER BY c.name ASC
");

$courses = $stmt->fetchAll();

jsonResponse([
    'success' => true,
    'courses' => $courses
]);
