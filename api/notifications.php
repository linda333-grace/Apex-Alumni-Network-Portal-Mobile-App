<?php
// api/notifications.php
require_once __DIR__ . '/config/db.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? ($_POST['action'] ?? '');
$data = getJsonInput();

if ($method === 'GET') {
    $userId = intval($_GET['user_id'] ?? 0);
    if (!$userId) {
        jsonResponse(['success' => false, 'error' => 'User ID is required.'], 400);
    }

    $limit = intval($_GET['limit'] ?? 20);
    if ($limit <= 0 || $limit > 100) {
        $limit = 20;
    }

    $stmt = $pdo->prepare("
        SELECT id, user_id, title, message, type, is_read, created_at
        FROM notifications
        WHERE user_id = ?
        ORDER BY created_at DESC
        LIMIT ?
    ");
    $stmt->bindValue(1, $userId, PDO::PARAM_INT);
    $stmt->bindValue(2, $limit, PDO::PARAM_INT);
    $stmt->execute();
    $notifications = $stmt->fetchAll();

    $countStmt = $pdo->prepare("SELECT COUNT(*) FROM notifications WHERE user_id = ? AND is_read = 0");
    $countStmt->execute([$userId]);
    $unreadCount = (int)$countStmt->fetchColumn();

    jsonResponse([
        'success' => true,
        'unread_count' => $unreadCount,
        'notifications' => $notifications
    ]);
}

if ($method === 'POST') {
    $action = $data['action'] ?? $action;
    $userId = intval($data['user_id'] ?? 0);

    if (!$userId) {
        jsonResponse(['success' => false, 'error' => 'User ID is required.'], 400);
    }

    if ($action === 'mark_read') {
        $notificationId = intval($data['notification_id'] ?? 0);
        if (!$notificationId) {
            jsonResponse(['success' => false, 'error' => 'Notification ID is required.'], 400);
        }

        $stmt = $pdo->prepare("UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?");
        $stmt->execute([$notificationId, $userId]);

        jsonResponse([
            'success' => true,
            'message' => 'Notification marked as read.'
        ]);
    }

    if ($action === 'mark_all_read') {
        $stmt = $pdo->prepare("UPDATE notifications SET is_read = 1 WHERE user_id = ?");
        $stmt->execute([$userId]);

        jsonResponse([
            'success' => true,
            'message' => 'All notifications marked as read.'
        ]);
    }

    if ($action === 'delete') {
        $notificationId = intval($data['notification_id'] ?? 0);
        if (!$notificationId) {
            jsonResponse(['success' => false, 'error' => 'Notification ID is required.'], 400);
        }

        $stmt = $pdo->prepare("DELETE FROM notifications WHERE id = ? AND user_id = ?");
        $stmt->execute([$notificationId, $userId]);

        jsonResponse([
            'success' => true,
            'message' => 'Notification deleted.'
        ]);
    }

    if ($action === 'clear_all') {
        $stmt = $pdo->prepare("DELETE FROM notifications WHERE user_id = ?");
        $stmt->execute([$userId]);

        jsonResponse([
            'success' => true,
            'message' => 'All notifications cleared.'
        ]);
    }
}

jsonResponse(['success' => false, 'error' => 'Unsupported method or action.'], 400);
