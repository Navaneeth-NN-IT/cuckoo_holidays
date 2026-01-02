<?php

class UserController {
    private $db;

    public function __construct($db = null) {
        $this->db = $db ?? Database::getConnection();
    }

    // GET all users
    public function index() {
        $stmt = $this->db->prepare("
            SELECT id, name, phone, email, role, status, created_at
            FROM users
            WHERE role != 'admin'
            ORDER BY created_at DESC
        ");
        $stmt->execute();
        $users = $stmt->fetchAll(PDO::FETCH_ASSOC);

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $users]);
    }

    // GET single user
    public function show($id) {
        $stmt = $this->db->prepare("
            SELECT id, name, phone, email, role, status, created_at
            FROM users
            WHERE id = ?
        ");
        $stmt->execute([$id]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'User not found']);
            return;
        }

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $user]);
    }

    // POST create user
    public function store() {
        $data = json_decode(file_get_contents('php://input'), true);

        // Validate required fields
        if (empty($data['name']) || empty($data['phone'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Name and phone are required']);
            return;
        }

        // Check if phone already exists
        $checkStmt = $this->db->prepare("SELECT id FROM users WHERE phone = ?");
        $checkStmt->execute([$data['phone']]);
        if ($checkStmt->fetch()) {
            http_response_code(409);
            echo json_encode(['success' => false, 'error' => 'Phone number already exists']);
            return;
        }

        // Check if email already exists (if provided)
        if (!empty($data['email'])) {
            $emailStmt = $this->db->prepare("SELECT id FROM users WHERE email = ?");
            $emailStmt->execute([$data['email']]);
            if ($emailStmt->fetch()) {
                http_response_code(409);
                echo json_encode(['success' => false, 'error' => 'Email already exists']);
                return;
            }
        }

        $stmt = $this->db->prepare("
            INSERT INTO users (name, phone, email, role, status)
            VALUES (?, ?, ?, ?, ?)
        ");

        if ($stmt->execute([
            $data['name'],
            $data['phone'],
            $data['email'] ?? null,
            $data['role'] ?? 'user',
            $data['status'] ?? 'active'
        ])) {
            $id = $this->db->lastInsertId();
            http_response_code(201);
            echo json_encode([
                'success' => true,
                'message' => 'User created successfully',
                'data' => ['id' => $id]
            ]);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to create user']);
        }
    }

    // PUT update user
    public function update($id) {
        $data = json_decode(file_get_contents('php://input'), true);

        // Check if user exists
        $checkStmt = $this->db->prepare("SELECT id FROM users WHERE id = ?");
        $checkStmt->execute([$id]);
        if (!$checkStmt->fetch()) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'User not found']);
            return;
        }

        $stmt = $this->db->prepare("
            UPDATE users 
            SET name = COALESCE(?, name),
                phone = COALESCE(?, phone),
                email = COALESCE(?, email),
                status = COALESCE(?, status)
            WHERE id = ?
        ");

        if ($stmt->execute([
            $data['name'] ?? null,
            $data['phone'] ?? null,
            $data['email'] ?? null,
            $data['status'] ?? null,
            $id
        ])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'User updated successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update user']);
        }
    }

    // DELETE user
    public function destroy($id) {
        // Check if user exists
        $checkStmt = $this->db->prepare("SELECT id FROM users WHERE id = ?");
        $checkStmt->execute([$id]);
        if (!$checkStmt->fetch()) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'User not found']);
            return;
        }

        // Check if user is in any trips
        $tripStmt = $this->db->prepare("SELECT COUNT(*) as count FROM trip_participants WHERE user_id = ?");
        $tripStmt->execute([$id]);
        $result = $tripStmt->fetch(PDO::FETCH_ASSOC);

        if ($result['count'] > 0) {
            http_response_code(409);
            echo json_encode(['success' => false, 'error' => 'Cannot delete user with active trips']);
            return;
        }

        $stmt = $this->db->prepare("DELETE FROM users WHERE id = ?");
        if ($stmt->execute([$id])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'User deleted successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to delete user']);
        }
    }

    // Get trip members for a leader
    public function getTripMembers($tripId) {
        try {
            $stmt = $this->db->prepare("
                SELECT 
                    tp.id as participant_id,
                    u.id,
                    u.name,
                    u.phone,
                    u.email,
                    tp.role_in_trip,
                    tp.emergency_contact,
                    COALESCE(mp.amount_to_pay, 0) as amount_to_pay,
                    COALESCE(mp.amount_paid, 0) as amount_paid,
                    COALESCE(mp.amount_to_pay - mp.amount_paid, 0) as balance,
                    COALESCE(mp.payment_status, 'pending') as payment_status
                FROM trip_participants tp
                INNER JOIN users u ON tp.user_id = u.id
                LEFT JOIN member_payments mp ON tp.trip_id = mp.trip_id AND tp.user_id = mp.user_id
                WHERE tp.trip_id = ?
                ORDER BY tp.role_in_trip DESC, u.name ASC
            ");
            $stmt->execute([$tripId]);
            $members = $stmt->fetchAll(PDO::FETCH_ASSOC);

            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $members]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to get members: ' . $e->getMessage()]);
        }
    }

    // Add member to trip (for leader)
    public function addTripMember($tripId) {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['phone'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Phone number is required']);
            return;
        }

        // Check if user exists
        $userStmt = $this->db->prepare("SELECT id FROM users WHERE phone = ?");
        $userStmt->execute([$data['phone']]);
        $user = $userStmt->fetch(PDO::FETCH_ASSOC);

        if (!$user) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'User not found with this phone number']);
            return;
        }

        // Check if already a member
        $memberStmt = $this->db->prepare("SELECT id FROM trip_participants WHERE trip_id = ? AND user_id = ?");
        $memberStmt->execute([$tripId, $user['id']]);
        if ($memberStmt->fetch()) {
            http_response_code(409);
            echo json_encode(['success' => false, 'error' => 'User is already a member of this trip']);
            return;
        }

        // Add member
        $stmt = $this->db->prepare("
            INSERT INTO trip_participants (trip_id, user_id, role_in_trip)
            VALUES (?, ?, ?)
        ");

        if ($stmt->execute([$tripId, $user['id'], 'member'])) {
            // Initialize member payment record
            $this->initializeMemberPayment($tripId, $user['id']);

            http_response_code(201);
            echo json_encode(['success' => true, 'message' => 'Member added successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to add member']);
        }
    }

    // Initialize payment record for new member
    private function initializeMemberPayment($tripId, $userId) {
        // Get trip cost details
        $stmt = $this->db->prepare("
            SELECT t.max_participants, p.total_package_cost 
            FROM trips t 
            LEFT JOIN payments p ON t.id = p.trip_id 
            WHERE t.id = ?
        ");
        $stmt->execute([$tripId]);
        $trip = $stmt->fetch(PDO::FETCH_ASSOC);

        $amountToPay = 0;
        if ($trip && $trip['total_package_cost'] && $trip['max_participants'] > 0) {
            $amountToPay = round($trip['total_package_cost'] / $trip['max_participants'], 2);
        }

        $insertStmt = $this->db->prepare("
            INSERT INTO member_payments (trip_id, user_id, amount_to_pay, amount_paid, payment_status)
            VALUES (?, ?, ?, 0, 'pending')
            ON DUPLICATE KEY UPDATE amount_to_pay = VALUES(amount_to_pay)
        ");
        $insertStmt->execute([$tripId, $userId, $amountToPay]);
    }

    // Remove member from trip
    public function removeTripMember($tripId, $participantId) {
        // Check if participant exists and belongs to trip
        $stmt = $this->db->prepare("SELECT user_id, role_in_trip FROM trip_participants WHERE id = ? AND trip_id = ?");
        $stmt->execute([$participantId, $tripId]);
        $participant = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$participant) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Participant not found']);
            return;
        }

        // Prevent removing the only leader
        if ($participant['role_in_trip'] === 'leader') {
            $leaderCount = $this->db->prepare("SELECT COUNT(*) as count FROM trip_participants WHERE trip_id = ? AND role_in_trip = 'leader'");
            $leaderCount->execute([$tripId]);
            $result = $leaderCount->fetch(PDO::FETCH_ASSOC);
            if ($result['count'] <= 1) {
                http_response_code(409);
                echo json_encode(['success' => false, 'error' => 'Cannot remove the only leader of the trip']);
                return;
            }
        }

        $deleteStmt = $this->db->prepare("DELETE FROM trip_participants WHERE id = ?");
        if ($deleteStmt->execute([$participantId])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Member removed successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to remove member']);
        }
    }

    // Update member payment status
    public function updateMemberPayment($tripId, $userId) {
        $data = json_decode(file_get_contents('php://input'), true);

        // Check if payment record exists
        $checkStmt = $this->db->prepare("
            SELECT id, amount_to_pay, amount_paid FROM member_payments 
            WHERE trip_id = ? AND user_id = ?
        ");
        $checkStmt->execute([$tripId, $userId]);
        $payment = $checkStmt->fetch(PDO::FETCH_ASSOC);

        if (!$payment) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Payment record not found']);
            return;
        }

        $amountToPay = (float) $payment['amount_to_pay'];
        $currentAmountPaid = (float) $payment['amount_paid'];
        
        // Initialize variables with current values
        $newAmountPaid = $currentAmountPaid;
        $newStatus = null;

        // Case 1: Explicit status update (e.g. from Leader)
        if (isset($data['payment_status'])) {
            $newStatus = $data['payment_status'];
            
            // Adjust amount based on status if amount is not explicitly provided
            if (!isset($data['amount_paid'])) {
                if ($newStatus === 'paid') {
                    $newAmountPaid = $amountToPay;
                } elseif ($newStatus === 'pending') {
                    $newAmountPaid = 0;
                }
                // For 'partial', we keep the current amount unless specified
            }
        }

        // Case 2: Explicit amount update (e.g. from Admin or partial payment)
        if (isset($data['amount_paid'])) {
            $newAmountPaid = (float) $data['amount_paid'];
            
            // If status is NOT explicitly provided, derive it from amount
            if (!isset($data['payment_status'])) {
                $balance = $amountToPay - $newAmountPaid;
                if ($balance <= 0) {
                    $newStatus = 'Paid';
                } elseif ($newAmountPaid > 0) {
                    $newStatus = 'Partial';
                } else {
                    $newStatus = 'Pending';
                }
            }
        }

        // If neither was provided, error
        if (!isset($data['payment_status']) && !isset($data['amount_paid'])) {
             http_response_code(400);
             echo json_encode(['success' => false, 'error' => 'Either payment_status or amount_paid is required']);
             return;
        }

        $stmt = $this->db->prepare("
            UPDATE member_payments 
            SET amount_paid = ?, payment_status = ?
            WHERE trip_id = ? AND user_id = ?
        ");

        if ($stmt->execute([$newAmountPaid, $newStatus, $tripId, $userId])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Payment updated successfully', 'status' => $newStatus, 'amount_paid' => $newAmountPaid]);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update payment']);
        }
    }
}