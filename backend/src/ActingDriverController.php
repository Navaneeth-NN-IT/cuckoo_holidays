<?php

class ActingDriverController {
    private $db;

    public function __construct($db = null) {
        $this->db = $db ?? Database::getConnection();
    }

    // GET all acting drivers
    public function index() {
        $stmt = $this->db->prepare("
            SELECT id, name, phone, license_number, license_expiry, address, emergency_contact, notes, created_at
            FROM acting_drivers
            ORDER BY created_at DESC
        ");
        $stmt->execute();
        $drivers = $stmt->fetchAll(PDO::FETCH_ASSOC);

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $drivers]);
    }

    // GET single acting driver
    public function show($id) {
        $stmt = $this->db->prepare("
            SELECT id, name, phone, license_number, license_expiry, address, emergency_contact, notes, created_at
            FROM acting_drivers
            WHERE id = ?
        ");
        $stmt->execute([$id]);
        $driver = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$driver) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Acting driver not found']);
            return;
        }

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $driver]);
    }

    // GET acting driver trips
    public function getTrips($id) {
        // Get completed trips
        $completedStmt = $this->db->prepare("
            SELECT t.id, t.trip_name, t.start_date, t.end_date, t.status, p.package_name, e.acting_driver_allowance
            FROM trips t
            JOIN transport tr ON t.id = tr.trip_id
            LEFT JOIN packages p ON t.package_id = p.id
            LEFT JOIN expenses e ON t.id = e.trip_id
            WHERE tr.acting_driver_id = ? AND t.status = 'completed'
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
            WHERE tr.acting_driver_id = ? AND t.status IN ('scheduled', 'ongoing')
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

    // POST create acting driver
    public function store() {
        $data = json_decode(file_get_contents('php://input'), true);

        // Validate required fields
        if (empty($data['name']) || empty($data['phone'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Name and phone are required']);
            return;
        }

        // Validate phone format (basic check)
        if (!preg_match('/^[0-9]{10}$/', str_replace(['-', ' ', '+91'], '', $data['phone']))) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Invalid phone number']);
            return;
        }

        $stmt = $this->db->prepare("
            INSERT INTO acting_drivers (name, phone, license_number, license_expiry, address, emergency_contact, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");

        if ($stmt->execute([
            $data['name'],
            $data['phone'],
            !empty($data['license_number']) ? $data['license_number'] : null,
            !empty($data['license_expiry']) ? $data['license_expiry'] : null,
            !empty($data['address']) ? $data['address'] : null,
            !empty($data['emergency_contact']) ? $data['emergency_contact'] : null,
            !empty($data['notes']) ? $data['notes'] : null
        ])) {
            $id = $this->db->lastInsertId();
            http_response_code(201);
            echo json_encode([
                'success' => true,
                'message' => 'Acting driver created successfully',
                'data' => [
                    'id' => $id,
                    'name' => $data['name'],
                    'phone' => $data['phone']
                ]
            ]);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to create acting driver']);
        }
    }

    // PUT update acting driver
    public function update($id) {
        $data = json_decode(file_get_contents('php://input'), true);

        // Check if acting driver exists
        $checkStmt = $this->db->prepare("SELECT id FROM acting_drivers WHERE id = ?");
        $checkStmt->execute([$id]);
        if (!$checkStmt->fetch()) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Acting driver not found']);
            return;
        }

        // Validate phone if provided
        if (!empty($data['phone']) && !preg_match('/^[0-9]{10}$/', str_replace(['-', ' ', '+91'], '', $data['phone']))) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Invalid phone number']);
            return;
        }

        $stmt = $this->db->prepare("
            UPDATE acting_drivers 
            SET name = ?, phone = ?, license_number = ?, license_expiry = ?, address = ?, emergency_contact = ?, notes = ?
            WHERE id = ?
        ");

        if ($stmt->execute([
            $data['name'],
            $data['phone'],
            !empty($data['license_number']) ? $data['license_number'] : null,
            !empty($data['license_expiry']) ? $data['license_expiry'] : null,
            !empty($data['address']) ? $data['address'] : null,
            !empty($data['emergency_contact']) ? $data['emergency_contact'] : null,
            !empty($data['notes']) ? $data['notes'] : null,
            $id
        ])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Acting driver updated successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update acting driver']);
        }
    }

    // DELETE acting driver
    public function destroy($id) {
        // Check if acting driver exists
        $checkStmt = $this->db->prepare("SELECT id FROM acting_drivers WHERE id = ?");
        $checkStmt->execute([$id]);
        if (!$checkStmt->fetch()) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Acting driver not found']);
            return;
        }

        // Check if acting driver is assigned to any trips
        $tripStmt = $this->db->prepare("SELECT COUNT(*) as count FROM transport WHERE acting_driver_id = ?");
        $tripStmt->execute([$id]);
        $tripCount = $tripStmt->fetch(PDO::FETCH_ASSOC);

        if ($tripCount['count'] > 0) {
            http_response_code(400);
            echo json_encode([
                'success' => false, 
                'error' => 'Cannot delete acting driver. They are assigned to ' . $tripCount['count'] . ' trip(s)'
            ]);
            return;
        }

        $stmt = $this->db->prepare("DELETE FROM acting_drivers WHERE id = ?");
        if ($stmt->execute([$id])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Acting driver deleted successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to delete acting driver']);
        }
    }
}
