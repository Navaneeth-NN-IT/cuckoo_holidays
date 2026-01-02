<?php

class VehicleOwnerController {
    private $db;

    public function __construct($db = null) {
        $this->db = $db ?? Database::getConnection();
    }

    // GET all vehicle owners
    public function index() {
        $stmt = $this->db->prepare("
            SELECT vo.id, vo.name, vo.contact, vo.owner_type, vo.created_at,
                   COUNT(v.id) as vehicle_count
            FROM vehicle_owners vo
            LEFT JOIN vehicles v ON vo.id = v.owner_id
            GROUP BY vo.id, vo.name, vo.contact, vo.owner_type, vo.created_at
            ORDER BY vo.created_at DESC
        ");
        $stmt->execute();
        $owners = $stmt->fetchAll(PDO::FETCH_ASSOC);

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $owners]);
    }

    // GET single vehicle owner
    public function show($id) {
        $stmt = $this->db->prepare("
            SELECT id, name, contact, owner_type, created_at
            FROM vehicle_owners
            WHERE id = ?
        ");
        $stmt->execute([$id]);
        $owner = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$owner) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Vehicle owner not found']);
            return;
        }

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $owner]);
    }

    // POST create vehicle owner
    public function store() {
        $data = json_decode(file_get_contents('php://input'), true);

        // Validate required fields
        if (empty($data['name']) || empty($data['contact']) || empty($data['owner_type'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Missing required fields']);
            return;
        }

        // Validate owner_type
        if (!in_array($data['owner_type'], ['company', 'vendor'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid owner_type. Must be company or vendor']);
            return;
        }

        $stmt = $this->db->prepare("
            INSERT INTO vehicle_owners (name, contact, owner_type)
            VALUES (?, ?, ?)
        ");

        if ($stmt->execute([
            $data['name'],
            $data['contact'],
            $data['owner_type']
        ])) {
            $id = $this->db->lastInsertId();
            http_response_code(201);
            echo json_encode([
                'success' => true,
                'message' => 'Vehicle owner created successfully',
                'data' => [
                    'id' => $id,
                    'name' => $data['name'],
                    'contact' => $data['contact'],
                    'owner_type' => $data['owner_type']
                ]
            ]);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to create vehicle owner']);
        }
    }

    // PUT update vehicle owner
    public function update($id) {
        $data = json_decode(file_get_contents('php://input'), true);

        // Check if owner exists
        $checkStmt = $this->db->prepare("SELECT id FROM vehicle_owners WHERE id = ?");
        $checkStmt->execute([$id]);
        if (!$checkStmt->fetch()) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Vehicle owner not found']);
            return;
        }

        // Validate owner_type if provided
        if (!empty($data['owner_type']) && !in_array($data['owner_type'], ['company', 'vendor'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Invalid owner_type. Must be company or vendor']);
            return;
        }

        $stmt = $this->db->prepare("
            UPDATE vehicle_owners 
            SET name = ?, contact = ?, owner_type = ?
            WHERE id = ?
        ");

        if ($stmt->execute([
            $data['name'] ?? $data['name'],
            $data['contact'] ?? $data['contact'],
            $data['owner_type'] ?? $data['owner_type'],
            $id
        ])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Vehicle owner updated successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update vehicle owner']);
        }
    }

    // DELETE vehicle owner
    public function destroy($id) {
        // Check if owner exists
        $checkStmt = $this->db->prepare("SELECT id FROM vehicle_owners WHERE id = ?");
        $checkStmt->execute([$id]);
        if (!$checkStmt->fetch()) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Vehicle owner not found']);
            return;
        }

        // Check if owner has vehicles
        $vehiclesStmt = $this->db->prepare("SELECT COUNT(*) as count FROM vehicles WHERE owner_id = ?");
        $vehiclesStmt->execute([$id]);
        $result = $vehiclesStmt->fetch(PDO::FETCH_ASSOC);

        if ($result['count'] > 0) {
            http_response_code(409);
            echo json_encode(['success' => false, 'error' => 'Cannot delete owner with active vehicles']);
            return;
        }

        $stmt = $this->db->prepare("DELETE FROM vehicle_owners WHERE id = ?");
        if ($stmt->execute([$id])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Vehicle owner deleted successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to delete vehicle owner']);
        }
    }
}
