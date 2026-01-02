<?php

require_once __DIR__ . '/JwtHandler.php';

class AuthController {
    private $db;
    private $jwt;

    public function __construct($db = null) {
        $this->db = $db ?? Database::getConnection();
        $this->jwt = new JwtHandler();
    }

    // Register a new user (Team Leader)
    public function register() {
        $data = json_decode(file_get_contents('php://input'), true);

        // Validate required fields
        if (empty($data['name']) || empty($data['email']) || empty($data['password'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Name, email, and password are required']);
            return;
        }

        // Validate email format
        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Invalid email format']);
            return;
        }

        // Validate password strength (minimum 8 characters, at least 1 number)
        if (strlen($data['password']) < 8) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Password must be at least 8 characters']);
            return;
        }
        
        if (!preg_match('/[0-9]/', $data['password'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Password must contain at least one number']);
            return;
        }

        // Validate name length
        if (strlen($data['name']) > 100) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Name is too long']);
            return;
        }

        // Check if email already exists
        $emailStmt = $this->db->prepare("SELECT id FROM users WHERE email = ?");
        $emailStmt->execute([$data['email']]);
        if ($emailStmt->fetch()) {
            http_response_code(409);
            echo json_encode(['success' => false, 'error' => 'Email already registered']);
            return;
        }

        // Check if phone already exists (if provided)
        if (!empty($data['phone'])) {
            $checkStmt = $this->db->prepare("SELECT id FROM users WHERE phone = ?");
            $checkStmt->execute([$data['phone']]);
            if ($checkStmt->fetch()) {
                http_response_code(409);
                echo json_encode(['success' => false, 'error' => 'Phone number already registered']);
                return;
            }
        }

        // Hash password
        $hashedPassword = password_hash($data['password'], PASSWORD_BCRYPT);

        $stmt = $this->db->prepare("
            INSERT INTO users (name, phone, email, password, role, status)
            VALUES (?, ?, ?, ?, ?, ?)
        ");

        if ($stmt->execute([
            $data['name'],
            $data['phone'] ?? null,
            $data['email'],
            $hashedPassword,
            'user', // Force role to user for public registration
            'active'
        ])) {
            $id = $this->db->lastInsertId();
            http_response_code(201);
            echo json_encode([
                'success' => true,
                'message' => 'Account created successfully',
                'data' => ['id' => $id, 'name' => $data['name'], 'email' => $data['email'], 'role' => 'user']
            ]);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to create account']);
        }
    }

    // Google Login
    public function googleLogin() {
        $data = json_decode(file_get_contents('php://input'), true);
        $token = $data['token'] ?? '';

        if (empty($token)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Token is required']);
            return;
        }

        // Verify token with Google
        $url = "https://oauth2.googleapis.com/tokeninfo?id_token=" . $token;
        $response = @file_get_contents($url);
        
        if ($response === false) {
             http_response_code(401);
             echo json_encode(['success' => false, 'error' => 'Invalid Google token']);
             return;
        }

        $payload = json_decode($response, true);
        
        if (isset($payload['error_description']) || !isset($payload['email'])) {
             http_response_code(401);
             echo json_encode(['success' => false, 'error' => 'Invalid Google token payload']);
             return;
        }

        $email = $payload['email'];
        $name = $payload['name'];

        // Check if user exists
        $stmt = $this->db->prepare("SELECT id, name, phone, email, role, status FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($user) {
            if ($user['status'] !== 'active') {
                http_response_code(403);
                echo json_encode(['success' => false, 'error' => 'Your account is inactive']);
                return;
            }
            
            $token = $this->jwt->generateToken([
                'id' => $user['id'],
                'role' => $user['role'],
                'email' => $user['email']
            ]);
            
            echo json_encode(['success' => true, 'data' => $user, 'token' => $token]);
        } else {
            // Create new user
            $insertStmt = $this->db->prepare("
                INSERT INTO users (name, email, role, status, password)
                VALUES (?, ?, 'user', 'active', ?)
            ");
            
            if ($insertStmt->execute([$name, $email, null])) {
                $id = $this->db->lastInsertId();
                $newUser = [
                    'id' => $id,
                    'name' => $name,
                    'email' => $email,
                    'phone' => null,
                    'role' => 'user',
                    'status' => 'active'
                ];
                
                $token = $this->jwt->generateToken([
                    'id' => $id,
                    'role' => 'user',
                    'email' => $email
                ]);
                
                echo json_encode(['success' => true, 'data' => $newUser, 'token' => $token]);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'error' => 'Failed to create user']);
            }
        }
    }

    // Login user
    public function login() {
        $data = json_decode(file_get_contents('php://input'), true);

        $identifier = $data['identifier'] ?? $data['phone'] ?? $data['email'] ?? null;

        if (empty($identifier) || empty($data['password'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Email/Phone and password are required']);
            return;
        }

        // Check for both admin and regular users
        $stmt = $this->db->prepare("SELECT id, name, phone, email, role, password FROM users WHERE email = ? OR phone = ?");
        $stmt->execute([$identifier, $identifier]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user || !password_verify($data['password'], $user['password'])) {
            http_response_code(401);
            echo json_encode(['success' => false, 'error' => 'Invalid credentials']);
            return;
        }

        // Check if account is active
        $statusStmt = $this->db->prepare("SELECT status FROM users WHERE id = ?");
        $statusStmt->execute([$user['id']]);
        $status = $statusStmt->fetchColumn();
        
        if ($status !== 'active') {
            http_response_code(403);
            echo json_encode(['success' => false, 'error' => 'Your account is inactive']);
            return;
        }

        // Return user data based on role
        $token = $this->jwt->generateToken([
            'id' => $user['id'],
            'role' => $user['role'],
            'email' => $user['email']
        ]);

        http_response_code(200);
        echo json_encode([
            'success' => true,
            'message' => 'Login successful',
            'token' => $token,
            'data' => [
                'id' => $user['id'],
                'name' => $user['name'],
                'phone' => $user['phone'],
                'email' => $user['email'],
                'role' => $user['role']
            ]
        ]);
    }

    // Get user trips
    public function getUserTrips($userId) {
        try {
            $stmt = $this->db->prepare("
                SELECT 
                    t.id,
                    t.trip_code,
                    t.trip_name,
                    t.start_date,
                    t.end_date,
                    t.total_days,
                    t.total_nights,
                    t.group_size,
                    t.max_participants,
                    t.status,
                    tp.role_in_trip,
                    p.package_name,
                    p.destination,
                    CASE WHEN r.id IS NOT NULL THEN 1 ELSE 0 END as has_reviewed,
                    (SELECT COUNT(*) FROM trip_participants WHERE trip_id = t.id) as participant_count
                FROM trips t
                INNER JOIN trip_participants tp ON t.id = tp.trip_id
                LEFT JOIN packages p ON t.package_id = p.id
                LEFT JOIN trip_reviews r ON t.id = r.trip_id AND r.user_id = tp.user_id
                WHERE tp.user_id = ?
                ORDER BY t.start_date DESC
            ");
            $stmt->execute([$userId]);
            $trips = $stmt->fetchAll(PDO::FETCH_ASSOC);

            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $trips]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to fetch trips']);
        }
    }
}