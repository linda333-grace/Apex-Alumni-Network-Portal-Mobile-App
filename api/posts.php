<?php
// api/posts.php
require_once __DIR__ . '/config/db.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? ($_POST['action'] ?? '');
$data = getJsonInput();

if ($method === 'GET') {
    // 1. Get comments for a post
    if ($action === 'comments') {
        $postId = intval($_GET['post_id'] ?? 0);
        if (!$postId) {
            jsonResponse(['success' => false, 'error' => 'Post ID is required.'], 400);
        }

        $stmt = $pdo->prepare("
            SELECT pc.*, u.name AS author_name, u.role AS author_role, u.course AS author_course, u.avatar AS author_avatar
            FROM post_comments pc
            JOIN users u ON pc.user_id = u.id
            WHERE pc.post_id = ?
            ORDER BY pc.created_at ASC
        ");
        $stmt->execute([$postId]);
        $comments = $stmt->fetchAll();

        jsonResponse([
            'success' => true,
            'comments' => $comments
        ]);
    }

    // 2. Single post view
    if ($action === 'single' || (isset($_GET['post_id']) && $action !== 'comments')) {
        $postId = intval($_GET['post_id'] ?? 0);
        $currentUserId = intval($_GET['current_user_id'] ?? 0);
        $stmt = $pdo->prepare("
            SELECT p.*,
                   u.name AS author_name,
                   u.role AS author_role,
                   u.course AS author_course,
                   u.company AS author_company,
                   u.job_title AS author_job_title,
                   u.avatar AS author_avatar,
                   u.whatsapp AS author_whatsapp,
                   (SELECT COUNT(*) FROM post_likes pl WHERE pl.post_id = p.id) AS likes_count,
                   (SELECT COUNT(*) FROM post_comments pc WHERE pc.post_id = p.id) AS comments_count,
                   " . ($currentUserId > 0 ? "(SELECT COUNT(*) FROM post_likes pl WHERE pl.post_id = p.id AND pl.user_id = $currentUserId) > 0" : "0") . " AS is_liked_by_me
            FROM posts p
            JOIN users u ON p.user_id = u.id
            WHERE p.id = ?
        ");
        $stmt->execute([$postId]);
        $post = $stmt->fetch();
        if ($post) {
            $post['is_liked_by_me'] = (bool)$post['is_liked_by_me'];
            $post['likes_count'] = (int)$post['likes_count'];
            $post['comments_count'] = (int)$post['comments_count'];
            jsonResponse(['success' => true, 'post' => $post]);
        }
        jsonResponse(['success' => false, 'error' => 'Post not found.'], 404);
    }

    // 3. Feed listing
    $courseFilter = trim($_GET['course'] ?? '');
    $categoryFilter = trim($_GET['category'] ?? '');
    $userIdFilter = intval($_GET['user_id'] ?? 0);
    $currentUserId = intval($_GET['current_user_id'] ?? 0);

    $sql = "
        SELECT p.*,
               u.name AS author_name,
               u.role AS author_role,
               u.course AS author_course,
               u.company AS author_company,
               u.job_title AS author_job_title,
               u.avatar AS author_avatar,
               u.whatsapp AS author_whatsapp,
               (SELECT COUNT(*) FROM post_likes pl WHERE pl.post_id = p.id) AS likes_count,
               (SELECT COUNT(*) FROM post_comments pc WHERE pc.post_id = p.id) AS comments_count,
               " . ($currentUserId > 0 ? "(SELECT COUNT(*) FROM post_likes pl WHERE pl.post_id = p.id AND pl.user_id = $currentUserId) > 0" : "0") . " AS is_liked_by_me
        FROM posts p
        JOIN users u ON p.user_id = u.id
        WHERE 1=1
    ";

    $params = [];
    if ($courseFilter) {
        $sql .= " AND p.course = ?";
        $params[] = $courseFilter;
    }
    if ($categoryFilter) {
        $sql .= " AND p.category = ?";
        $params[] = $categoryFilter;
    }
    if ($userIdFilter > 0) {
        $sql .= " AND p.user_id = ?";
        $params[] = $userIdFilter;
    }

    $sql .= " ORDER BY p.created_at DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $posts = $stmt->fetchAll();

    foreach ($posts as &$post) {
        $post['is_liked_by_me'] = (bool)$post['is_liked_by_me'];
        $post['likes_count'] = (int)$post['likes_count'];
        $post['comments_count'] = (int)$post['comments_count'];
    }

    jsonResponse([
        'success' => true,
        'posts' => $posts
    ]);
}

if ($method === 'POST') {
    $action = $data['action'] ?? $action;

    // Toggle Like
    if ($action === 'like') {
        $postId = intval($data['post_id'] ?? 0);
        $userId = intval($data['user_id'] ?? 0);

        if (!$postId || !$userId) {
            jsonResponse(['success' => false, 'error' => 'Post ID and User ID are required.'], 400);
        }

        // Check if already liked
        $check = $pdo->prepare("SELECT id FROM post_likes WHERE post_id = ? AND user_id = ?");
        $check->execute([$postId, $userId]);
        $existing = $check->fetch();

        if ($existing) {
            $del = $pdo->prepare("DELETE FROM post_likes WHERE post_id = ? AND user_id = ?");
            $del->execute([$postId, $userId]);
            $isLiked = false;
        } else {
            $ins = $pdo->prepare("INSERT INTO post_likes (post_id, user_id) VALUES (?, ?)");
            $ins->execute([$postId, $userId]);
            $isLiked = true;

            // Notify post author if not liking own post
            $authorStmt = $pdo->prepare("SELECT user_id, title FROM posts WHERE id = ?");
            $authorStmt->execute([$postId]);
            $postInfo = $authorStmt->fetch();
            if ($postInfo && $postInfo['user_id'] != $userId) {
                $userStmt = $pdo->prepare("SELECT name FROM users WHERE id = ?");
                $userStmt->execute([$userId]);
                $liker = $userStmt->fetch();
                $likerName = $liker ? $liker['name'] : 'Someone';

                $notif = $pdo->prepare("INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'like')");
                $notif->execute([$postInfo['user_id'], 'Post Liked', "$likerName liked your post: '{$postInfo['title']}'"]);
            }
        }

        // Return updated count
        $countStmt = $pdo->prepare("SELECT COUNT(*) FROM post_likes WHERE post_id = ?");
        $countStmt->execute([$postId]);
        $newCount = (int)$countStmt->fetchColumn();

        jsonResponse([
            'success' => true,
            'is_liked' => $isLiked,
            'likes_count' => $newCount
        ]);
    }

    // Add Comment
    if ($action === 'comment') {
        $postId = intval($data['post_id'] ?? 0);
        $userId = intval($data['user_id'] ?? 0);
        $commentText = trim($data['comment_text'] ?? '');

        if (!$postId || !$userId || !$commentText) {
            jsonResponse(['success' => false, 'error' => 'Post ID, User ID, and comment text are required.'], 400);
        }

        $stmt = $pdo->prepare("INSERT INTO post_comments (post_id, user_id, comment_text) VALUES (?, ?, ?)");
        $stmt->execute([$postId, $userId, $commentText]);
        $newId = $pdo->lastInsertId();

        // Get author for notification
        $authorStmt = $pdo->prepare("SELECT user_id, title FROM posts WHERE id = ?");
        $authorStmt->execute([$postId]);
        $postInfo = $authorStmt->fetch();
        if ($postInfo && $postInfo['user_id'] != $userId) {
            $userStmt = $pdo->prepare("SELECT name FROM users WHERE id = ?");
            $userStmt->execute([$userId]);
            $commenter = $userStmt->fetch();
            $commenterName = $commenter ? $commenter['name'] : 'A student';

            $notif = $pdo->prepare("INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'comment')");
            $notif->execute([$postInfo['user_id'], 'New Comment on Your Post', "$commenterName commented on '{$postInfo['title']}'"]);
        }

        // Return inserted comment
        $fetchStmt = $pdo->prepare("
            SELECT pc.*, u.name AS author_name, u.role AS author_role, u.course AS author_course, u.avatar AS author_avatar
            FROM post_comments pc
            JOIN users u ON pc.user_id = u.id
            WHERE pc.id = ?
        ");
        $fetchStmt->execute([$newId]);
        $comment = $fetchStmt->fetch();

        $countStmt = $pdo->prepare("SELECT COUNT(*) FROM post_comments WHERE post_id = ?");
        $countStmt->execute([$postId]);
        $commentsCount = (int)$countStmt->fetchColumn();

        jsonResponse([
            'success' => true,
            'comment' => $comment,
            'comments_count' => $commentsCount
        ], 201);
    }

    // Delete Post (Author only)
    if ($action === 'delete') {
        $postId = intval($data['post_id'] ?? 0);
        $userId = intval($data['user_id'] ?? 0);

        if (!$postId || !$userId) {
            jsonResponse(['success' => false, 'error' => 'Post ID and User ID are required.'], 400);
        }

        $check = $pdo->prepare("SELECT id FROM posts WHERE id = ? AND user_id = ?");
        $check->execute([$postId, $userId]);
        if (!$check->fetch()) {
            jsonResponse(['success' => false, 'error' => 'Post not found or you are not authorized to delete it.'], 403);
        }

        $del = $pdo->prepare("DELETE FROM posts WHERE id = ?");
        $del->execute([$postId]);

        jsonResponse(['success' => true, 'message' => 'Post deleted successfully.']);
    }

    // Create New Post (Alumni Experience)
    $userId = intval($data['user_id'] ?? 0);
    $title = trim($data['title'] ?? '');
    $content = trim($data['content'] ?? '');
    $course = trim($data['course'] ?? '');
    $category = trim($data['category'] ?? 'Field Experience');
    $imageUrl = trim($data['image_url'] ?? '');

    if (!$userId || !$title || !$content || !$course) {
        jsonResponse(['success' => false, 'error' => 'Title, content, course, and user ID are required.'], 400);
    }

    $stmt = $pdo->prepare("
        INSERT INTO posts (user_id, title, content, course, category, image_url)
        VALUES (?, ?, ?, ?, ?, ?)
    ");
    $stmt->execute([$userId, $title, $content, $course, $category, $imageUrl ?: null]);
    $newId = $pdo->lastInsertId();

    $fetchStmt = $pdo->prepare("
        SELECT p.*,
               u.name AS author_name,
               u.role AS author_role,
               u.course AS author_course,
               u.company AS author_company,
               u.job_title AS author_job_title,
               u.avatar AS author_avatar,
               0 AS likes_count,
               0 AS comments_count,
               0 AS is_liked_by_me
        FROM posts p
        JOIN users u ON p.user_id = u.id
        WHERE p.id = ?
    ");
    $fetchStmt->execute([$newId]);
    $post = $fetchStmt->fetch();

    jsonResponse([
        'success' => true,
        'message' => 'Post created successfully',
        'post' => $post
    ], 201);
}

jsonResponse(['success' => false, 'error' => 'Unsupported method'], 405);
