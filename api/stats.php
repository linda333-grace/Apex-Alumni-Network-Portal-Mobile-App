<?php
// api/stats.php
require_once __DIR__ . '/config/db.php';

$userId = intval($_GET['user_id'] ?? 0);
$role = trim($_GET['role'] ?? '');

$stats = [];

if ($userId > 0) {
    if ($role === 'alumni') {
        $progCount = $pdo->prepare("SELECT COUNT(*) FROM mentorship_programs WHERE mentor_id = ?");
        $progCount->execute([$userId]);
        $stats['my_programs'] = (int)$progCount->fetchColumn();

        $appCount = $pdo->prepare("SELECT COUNT(*) FROM mentorship_applications WHERE mentor_id = ?");
        $appCount->execute([$userId]);
        $stats['total_applicants'] = (int)$appCount->fetchColumn();

        $pendingCount = $pdo->prepare("SELECT COUNT(*) FROM mentorship_applications WHERE mentor_id = ? AND status = 'pending'");
        $pendingCount->execute([$userId]);
        $stats['pending_applicants'] = (int)$pendingCount->fetchColumn();

        $internCount = $pdo->prepare("SELECT COUNT(*) FROM internships WHERE poster_id = ?");
        $internCount->execute([$userId]);
        $stats['posted_internships'] = (int)$internCount->fetchColumn();

        $postCount = $pdo->prepare("SELECT COUNT(*) FROM posts WHERE user_id = ?");
        $postCount->execute([$userId]);
        $stats['my_posts'] = (int)$postCount->fetchColumn();
    } else {
        $appliedMentorships = $pdo->prepare("SELECT COUNT(*) FROM mentorship_applications WHERE student_id = ?");
        $appliedMentorships->execute([$userId]);
        $stats['applied_mentorships'] = (int)$appliedMentorships->fetchColumn();

        $acceptedMentorships = $pdo->prepare("SELECT COUNT(*) FROM mentorship_applications WHERE student_id = ? AND status = 'accepted'");
        $acceptedMentorships->execute([$userId]);
        $stats['accepted_mentorships'] = (int)$acceptedMentorships->fetchColumn();

        $appliedInternships = $pdo->prepare("SELECT COUNT(*) FROM internship_applications WHERE applicant_id = ?");
        $appliedInternships->execute([$userId]);
        $stats['applied_internships'] = (int)$appliedInternships->fetchColumn();
    }

    // Unread notifications
    $notifStmt = $pdo->prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 10");
    $notifStmt->execute([$userId]);
    $stats['recent_notifications'] = $notifStmt->fetchAll();

    // Unread messages count
    $unreadStmt = $pdo->prepare("SELECT COUNT(*) FROM messages WHERE receiver_id = ? AND is_read = 0");
    $unreadStmt->execute([$userId]);
    $stats['unread_messages'] = (int)$unreadStmt->fetchColumn();
}

// Global portal stats
$stats['total_alumni'] = (int)$pdo->query("SELECT COUNT(*) FROM users WHERE role = 'alumni'")->fetchColumn();
$stats['total_students'] = (int)$pdo->query("SELECT COUNT(*) FROM users WHERE role = 'student'")->fetchColumn();
$stats['total_courses'] = (int)$pdo->query("SELECT COUNT(*) FROM courses")->fetchColumn();
$stats['active_internships'] = (int)$pdo->query("SELECT COUNT(*) FROM internships WHERE status = 'active'")->fetchColumn();
$stats['available_mentors'] = (int)$pdo->query("SELECT COUNT(*) FROM users WHERE role = 'alumni' AND is_available_for_mentorship = 1")->fetchColumn();

jsonResponse([
    'success' => true,
    'stats' => $stats
]);
