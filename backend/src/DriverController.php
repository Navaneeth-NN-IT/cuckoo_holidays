<?php

class DriverController {
    private $db;

    public function __construct($db = null) {
        $this->db = $db ?? Database::getConnection();
    }

    // GET all drivers
    public function index() {
        $stmt = $this->db->prepare("
            SELECT id, name, phone, license_number, license_expiry, created_at
            FROM drivers
            ORDER BY created_at DESC
        ");
        $stmt->execute();
        $drivers = $stmt->fetchAll(PDO::FETCH_ASSOC);

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $drivers]);
    }

    // GET single driver
    public function show($id) {
        $stmt = $this->db->prepare("
            SELECT id, name, phone, license_number, license_expiry, created_at
            FROM drivers
            WHERE id = ?
        ");
        $stmt->execute([$id]);
        $driver = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$driver) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Driver not found']);
            return;
        }

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $driver]);
    }

    // GET driver trips
    public function getTrips($id) {
        // Get completed trips
        $completedStmt = $this->db->prepare("
            SELECT t.id, t.trip_name, t.start_date, t.end_date, t.status, p.package_name, e.driver_allowance
            FROM trips t
            JOIN transport tr ON t.id = tr.trip_id
            LEFT JOIN packages p ON t.package_id = p.id
            LEFT JOIN expenses e ON t.id = e.trip_id
            WHERE tr.driver_id = ? AND t.status = 'completed'
            ORDER BY t.start_date DESC
        ");
        $completedStmt->execute([$id]);
        $completedTrips = $completedStmt->fetchAll(PDO::FETCH_ASSOC);

        // Get upcoming/ongoing trips
        $upcomingStmt = $this->db->prepare("
            SELECT t.id, t.trip_name, t.start_date, t.end_date, t.status, p.package_name
            FROM trips t
            JOIN transport tr ON t.id = tr.trip_id
            LEFT JOIN packages p ON t.package_id = p.id
            WHERE tr.driver_id = ? AND t.status IN ('scheduled', 'ongoing')
            ORDER BY t.start_date ASC
        ");
        $upcomingStmt->execute([$id]);
        $upcomingTrips = $upcomingStmt->fetchAll(PDO::FETCH_ASSOC);

        http_response_code(200);
        echo json_encode([
            'success' => true, 
            'data' => [
                'completed_trips' => $completedTrips,
                'upcoming_trips' => $upcomingTrips,
                'completed_count' => count($completedTrips)
            ]
        ]);
    }

    // POST create driver
    public function store() {
        $data = json_decode(file_get_contents('php://input'), true);

        // Validate required fields
        if (empty($data['name']) || empty($data['phone']) || empty($data['license_number'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Missing required fields']);
            return;
        }

        // Validate phone format (basic check)
        if (!preg_match('/^[0-9]{10}$/', str_replace(['-', ' ', '+91'], '', $data['phone']))) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Invalid phone number']);
            return;
        }

        $stmt = $this->db->prepare("
            INSERT INTO drivers (name, phone, license_number, license_expiry)
            VALUES (?, ?, ?, ?)
        ");

        if ($stmt->execute([
            $data['name'],
            $data['phone'],
            $data['license_number'],
            $data['license_expiry'] ?? null
        ])) {
            $id = $this->db->lastInsertId();
            http_response_code(201);
            echo json_encode([
                'success' => true,
                'message' => 'Driver created successfully',
                'data' => [
                    'id' => $id,
                    'name' => $data['name'],
                    'phone' => $data['phone'],
                    'license_number' => $data['license_number']
                ]
            ]);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to create driver']);
        }
    }

    // PUT update driver
    public function update($id) {
        $data = json_decode(file_get_contents('php://input'), true);

        // Check if driver exists
        $checkStmt = $this->db->prepare("SELECT id FROM drivers WHERE id = ?");
        $checkStmt->execute([$id]);
        if (!$checkStmt->fetch()) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Driver not found']);
            return;
        }

        // Validate phone if provided
        if (!empty($data['phone']) && !preg_match('/^[0-9]{10}$/', str_replace(['-', ' ', '+91'], '', $data['phone']))) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Invalid phone number']);
            return;
        }

        $stmt = $this->db->prepare("
            UPDATE drivers 
            SET name = ?, phone = ?, license_number = ?, license_expiry = ?
            WHERE id = ?
        ");

        if ($stmt->execute([
            $data['name'] ?? $data['name'],
            $data['phone'] ?? $data['phone'],
            $data['license_number'] ?? $data['license_number'],
            $data['license_expiry'] ?? null,
            $id
        ])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Driver updated successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update driver']);
        }
    }

    // DELETE driver
    public function destroy($id) {
        // Check if driver exists
        $checkStmt = $this->db->prepare("SELECT id FROM drivers WHERE id = ?");
        $checkStmt->execute([$id]);
        if (!$checkStmt->fetch()) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Driver not found']);
            return;
        }

        // Check if driver is used in any transport assignments
        $usageStmt = $this->db->prepare("SELECT COUNT(*) FROM transport WHERE driver_id = ?");
        $usageStmt->execute([$id]);
        if ($usageStmt->fetchColumn() > 0) {
            http_response_code(409);
            echo json_encode(['success' => false, 'error' => 'Cannot delete driver because they are assigned to one or more trips.']);
            return;
        }

        $stmt = $this->db->prepare("DELETE FROM drivers WHERE id = ?");
        if ($stmt->execute([$id])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Driver deleted successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to delete driver']);
        }
    }
}
