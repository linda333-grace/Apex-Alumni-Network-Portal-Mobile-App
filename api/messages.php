<?php
// api/messages.php
require_once __DIR__ . '/config/db.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? ($_POST['action'] ?? '');
$data = getJsonInput();

if ($method === 'GET') {
    // 1. Thread between two users
    if ($action === 'thread') {
        $userId = intval($_GET['user_id'] ?? 0);
        $otherUserId = intval($_GET['other_user_id'] ?? 0);

        if (!$userId || !$otherUserId) {
            jsonResponse(['success' => false, 'error' => 'User ID and Other User ID are required.'], 400);
        }

        // Mark incoming messages as read
        $mark = $pdo->prepare("UPDATE messages SET is_read = 1 WHERE receiver_id = ? AND sender_id = ?");
        $mark->execute([$userId, $otherUserId]);

        // Fetch thread
        $stmt = $pdo->prepare("
            SELECT m.*,
                   s.name AS sender_name, s.avatar AS sender_avatar, s.role AS sender_role,
                   r.name AS receiver_name, r.avatar AS receiver_avatar, r.role AS receiver_role
            FROM messages m
            JOIN users s ON m.sender_id = s.id
            JOIN users r ON m.receiver_id = r.id
            WHERE (m.sender_id = ? AND m.receiver_id = ?)
               OR (m.sender_id = ? AND m.receiver_id = ?)
            ORDER BY m.created_at ASC
        ");
        $stmt->execute([$userId, $otherUserId, $otherUserId, $userId]);
        $messages = $stmt->fetchAll();

        // Also fetch other user profile
        $uStmt = $pdo->prepare("SELECT id, name, role, course, company, job_title, avatar, whatsapp, phone FROM users WHERE id = ?");
        $uStmt->execute([$otherUserId]);
        $otherUser = $uStmt->fetch();

        jsonResponse([
            'success' => true,
            'other_user' => $otherUser,
            'messages' => $messages
        ]);
    }

    // 2. Conversations list
    $userId = intval($_GET['user_id'] ?? 0);
    if (!$userId) {
        jsonResponse(['success' => false, 'error' => 'User ID is required.'], 400);
    }

    // Find all distinct chat partners
    $sql = "
        SELECT u.id, u.name, u.role, u.course, u.company, u.job_title, u.avatar, u.whatsapp, u.phone,
               latest.message AS last_message,
               latest.created_at AS last_message_time,
               latest.sender_id AS last_sender_id,
               (SELECT COUNT(*) FROM messages m2 WHERE m2.sender_id = u.id AND m2.receiver_id = ? AND m2.is_read = 0) AS unread_count
        FROM users u
        INNER JOIN (
            SELECT 
                CASE WHEN sender_id = ? THEN receiver_id ELSE sender_id END AS partner_id,
                message,
                created_at,
                sender_id,
                ROW_NUMBER() OVER (
                    PARTITION BY CASE WHEN sender_id = ? THEN receiver_id ELSE sender_id END 
                    ORDER BY created_at DESC
                ) as rn
            FROM messages
            WHERE sender_id = ? OR receiver_id = ?
        ) latest ON latest.partner_id = u.id AND latest.rn = 1
        ORDER BY latest.created_at DESC
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([$userId, $userId, $userId, $userId, $userId]);
    $conversations = $stmt->fetchAll();

    jsonResponse([
        'success' => true,
        'conversations' => $conversations
    ]);
}

if ($method === 'POST') {
    $senderId = intval($data['sender_id'] ?? 0);
    $receiverId = intval($data['receiver_id'] ?? 0);
    $message = trim($data['message'] ?? '');

    if (!$senderId || !$receiverId || !$message) {
        jsonResponse(['success' => false, 'error' => 'Sender ID, Receiver ID, and message text are required.'], 400);
    }

    $stmt = $pdo->prepare("INSERT INTO messages (sender_id, receiver_id, message) VALUES (?, ?, ?)");
    $stmt->execute([$senderId, $receiverId, $message]);
    $newId = $pdo->lastInsertId();

    // Fetch newly created message
    $fetchStmt = $pdo->prepare("
        SELECT m.*, s.name AS sender_name, s.avatar AS sender_avatar
        FROM messages m
        JOIN users s ON m.sender_id = s.id
        WHERE m.id = ?
    ");
    $fetchStmt->execute([$newId]);
    $msg = $fetchStmt->fetch();

    // Add notification
    $nStmt = $pdo->prepare("INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'message')");
    $nStmt->execute([$receiverId, 'New Direct Message', "{$msg['sender_name']}: " . substr($message, 0, 60) . "..."]);

    jsonResponse([
        'success' => true,
        'message_data' => $msg
    ], 201);
}

jsonResponse(['success' => false, 'error' => 'Unsupported method'], 405);
