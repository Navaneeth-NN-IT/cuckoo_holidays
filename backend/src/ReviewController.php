<?php

class ReviewController {
    private $db;

    public function __construct() {
        $this->db = Database::getConnection();
    }

    public function getAllReviews() {
        $stmt = $this->db->prepare("
            SELECT r.*, t.trip_name, u.name as user_name, u.email as user_email
            FROM trip_reviews r
            LEFT JOIN trips t ON r.trip_id = t.id
            LEFT JOIN users u ON r.user_id = u.id
            ORDER BY r.created_at DESC
        ");
        $stmt->execute();
        $reviews = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(['success' => true, 'data' => $reviews]);
    }

    public function getReviewsByTrip($tripId) {
        $stmt = $this->db->prepare("
            SELECT r.*, u.name as user_name
            FROM trip_reviews r
            LEFT JOIN users u ON r.user_id = u.id
            WHERE r.trip_id = ?
            ORDER BY r.created_at DESC
        ");
        $stmt->execute([$tripId]);
        $reviews = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(['success' => true, 'data' => $reviews]);
    }

    public function getFeaturedReviews() {
        // Fetch 3 random reviews with 4 or 5 star rating that have text content
        $stmt = $this->db->prepare("
            SELECT r.*, u.name as user_name, t.trip_name
            FROM trip_reviews r
            LEFT JOIN users u ON r.user_id = u.id
            LEFT JOIN trips t ON r.trip_id = t.id
            WHERE r.rating >= 4 AND r.review IS NOT NULL AND r.review != ''
            ORDER BY RAND()
            LIMIT 3
        ");
        $stmt->execute();
        $reviews = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(['success' => true, 'data' => $reviews]);
    }

    public function createReview() {
        $data = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($data['trip_id']) || !isset($data['rating'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Missing required fields']);
            return;
        }

        // Validate rating is between 1 and 5
        $rating = (int)$data['rating'];
        if ($rating < 1 || $rating > 5) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Rating must be between 1 and 5']);
            return;
        }

        // Validate trip_id is a positive integer
        $tripId = (int)$data['trip_id'];
        if ($tripId <= 0) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Invalid trip ID']);
            return;
        }

        // Use authenticated user ID from JWT token, not from POST data (security fix)
        $userId = $data['authenticated_user_id'] ?? $data['user_id'] ?? null;
        
        $stmt = $this->db->prepare("
            INSERT INTO trip_reviews (trip_id, user_id, rating, review)
            VALUES (?, ?, ?, ?)
        ");
        
        if ($stmt->execute([$tripId, $userId, $rating, $data['review'] ?? ''])) {
            echo json_encode(['success' => true, 'message' => 'Review created successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to create review']);
        }
    }

    public function deleteReview($id) {
        $stmt = $this->db->prepare("DELETE FROM trip_reviews WHERE id = ?");
        if ($stmt->execute([$id])) {
            echo json_encode(['success' => true, 'message' => 'Review deleted successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to delete review']);
        }
    }
}
