<?php

class VehicleController {
    private $db;

    public function __construct($db = null) {
        $this->db = $db ?? Database::getConnection();
    }

    // GET all vehicles
    public function index() {
        $stmt = $this->db->prepare("
            SELECT v.id, v.owner_id, v.vehicle_number, v.vehicle_type, v.seating_capacity,
                   v.fuel_type, v.insurance_expiry, v.fc_expiry, v.permit_expiry, v.is_active,
                   vo.name as owner_name, vo.owner_type
            FROM vehicles v
            LEFT JOIN vehicle_owners vo ON v.owner_id = vo.id
            ORDER BY v.created_at DESC
        ");
        $stmt->execute();
        $vehicles = $stmt->fetchAll(PDO::FETCH_ASSOC);

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $vehicles]);
    }

    // GET single vehicle
    public function show($id) {
        $stmt = $this->db->prepare("
            SELECT v.id, v.owner_id, v.vehicle_number, v.vehicle_type, v.seating_capacity,
                   v.fuel_type, v.insurance_expiry, v.fc_expiry, v.permit_expiry, v.is_active,
                   vo.name as owner_name, vo.owner_type
            FROM vehicles v
            LEFT JOIN vehicle_owners vo ON v.owner_id = vo.id
            WHERE v.id = ?
        ");
        $stmt->execute([$id]);
        $vehicle = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$vehicle) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Vehicle not found']);
            return;
        }

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $vehicle]);
    }

    // POST create vehicle
    public function store() {
        $data = json_decode(file_get_contents('php://input'), true);

        // Validate required fields
        if (empty($data['owner_id']) || empty($data['vehicle_number']) || empty($data['vehicle_type'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Missing required fields']);
            return;
        }

        // Check owner exists
        $ownerStmt = $this->db->prepare("SELECT id FROM vehicle_owners WHERE id = ?");
        $ownerStmt->execute([$data['owner_id']]);
        if (!$ownerStmt->fetch()) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Invalid owner_id']);
            return;
        }

        $stmt = $this->db->prepare("
            INSERT INTO vehicles (owner_id, vehicle_number, vehicle_type, seating_capacity, 
                                 fuel_type, insurance_expiry, fc_expiry, permit_expiry, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");

        if ($stmt->execute([
            $data['owner_id'],
            $data['vehicle_number'],
            $data['vehicle_type'],
            $data['seating_capacity'] ?? 0,
            $data['fuel_type'] ?? 'petrol',
            $data['insurance_expiry'] ?? null,
            $data['fc_expiry'] ?? null,
            $data['permit_expiry'] ?? null,
            $data['is_active'] ?? 1
        ])) {
            $id = $this->db->lastInsertId();
            http_response_code(201);
            echo json_encode([
                'success' => true,
                'message' => 'Vehicle created successfully',
                'data' => ['id' => $id]
            ]);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to create vehicle']);
        }
    }

    // PUT update vehicle
    public function update($id) {
        $data = json_decode(file_get_contents('php://input'), true);

        // Check if vehicle exists
        $checkStmt = $this->db->prepare("SELECT id FROM vehicles WHERE id = ?");
        $checkStmt->execute([$id]);
        if (!$checkStmt->fetch()) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Vehicle not found']);
            return;
        }

        // Check owner exists if provided
        if (!empty($data['owner_id'])) {
            $ownerStmt = $this->db->prepare("SELECT id FROM vehicle_owners WHERE id = ?");
            $ownerStmt->execute([$data['owner_id']]);
            if (!$ownerStmt->fetch()) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'Invalid owner_id']);
                return;
            }
        }

        $stmt = $this->db->prepare("
            UPDATE vehicles 
            SET owner_id = ?, vehicle_number = ?, vehicle_type = ?, seating_capacity = ?,
                fuel_type = ?, insurance_expiry = ?, fc_expiry = ?, permit_expiry = ?, is_active = ?
            WHERE id = ?
        ");

        if ($stmt->execute([
            $data['owner_id'] ?? $data['owner_id'],
            $data['vehicle_number'] ?? $data['vehicle_number'],
            $data['vehicle_type'] ?? $data['vehicle_type'],
            $data['seating_capacity'] ?? 0,
            $data['fuel_type'] ?? 'petrol',
            $data['insurance_expiry'] ?? null,
            $data['fc_expiry'] ?? null,
            $data['permit_expiry'] ?? null,
            $data['is_active'] ?? 1,
            $id
        ])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Vehicle updated successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update vehicle']);
        }
    }

    // PATCH toggle vehicle active status
    public function toggleStatus($id) {
        $checkStmt = $this->db->prepare("SELECT is_active FROM vehicles WHERE id = ?");
        $checkStmt->execute([$id]);
        $vehicle = $checkStmt->fetch(PDO::FETCH_ASSOC);

        if (!$vehicle) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Vehicle not found']);
            return;
        }

        $newStatus = $vehicle['is_active'] ? 0 : 1;
        $stmt = $this->db->prepare("UPDATE vehicles SET is_active = ? WHERE id = ?");

        if ($stmt->execute([$newStatus, $id])) {
            http_response_code(200);
            echo json_encode([
                'success' => true,
                'message' => 'Vehicle status updated successfully',
                'is_active' => $newStatus
            ]);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update vehicle status']);
        }
    }

    // GET vehicle history
    public function history($id) {
        $stmt = $this->db->prepare("
            SELECT t.id as trip_id, t.trip_name, t.start_date, t.end_date, t.status,
                   tr.start_km, tr.end_km, tr.rent_cost, tr.fuel_litres
            FROM transport tr
            JOIN trips t ON tr.trip_id = t.id
            WHERE tr.vehicle_id = ?
            ORDER BY t.start_date DESC
        ");
        $stmt->execute([$id]);
        $history = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Calculate derived fields
        foreach ($history as &$trip) {
            $trip['total_km'] = ($trip['end_km'] && $trip['start_km']) ? ($trip['end_km'] - $trip['start_km']) : 0;
            $trip['mileage'] = ($trip['total_km'] > 0 && $trip['fuel_litres'] > 0) ? round($trip['total_km'] / $trip['fuel_litres'], 2) : 0;
        }

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $history]);
    }

    // GET vehicle photos
    public function getPhotos($id) {
        $stmt = $this->db->prepare("SELECT * FROM vehicle_photos WHERE vehicle_id = ? ORDER BY uploaded_at DESC");
        $stmt->execute([$id]);
        $photos = $stmt->fetchAll(PDO::FETCH_ASSOC);

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $photos]);
    }

    // POST upload vehicle photo
    public function uploadPhoto($id) {
        if (!isset($_FILES['photo'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'No photo uploaded']);
            return;
        }

        $file = $_FILES['photo'];
        $allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        $allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
        $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        
        if (!in_array($file['type'], $allowedTypes) || !in_array($extension, $allowedExtensions)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Invalid file type']);
            return;
        }

        $uploadDir = __DIR__ . '/../public/uploads/vehicles/';
        if (!file_exists($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }

        $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
        $filename = 'vehicle_' . $id . '_' . uniqid() . '.' . $extension;
        $filepath = $uploadDir . $filename;

        if (move_uploaded_file($file['tmp_name'], $filepath)) {
            $photoUrl = '/uploads/vehicles/' . $filename;
            
            $stmt = $this->db->prepare("INSERT INTO vehicle_photos (vehicle_id, photo_url) VALUES (?, ?)");
            if ($stmt->execute([$id, $photoUrl])) {
                $photoId = $this->db->lastInsertId();
                http_response_code(201);
                echo json_encode([
                    'success' => true, 
                    'message' => 'Photo uploaded successfully',
                    'data' => [
                        'id' => $photoId,
                        'vehicle_id' => $id,
                        'photo_url' => $photoUrl
                    ]
                ]);
            } else {
                unlink($filepath); // Delete file if DB insert fails
                http_response_code(500);
                echo json_encode(['success' => false, 'error' => 'Failed to save photo record']);
            }
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to upload file']);
        }
    }

    // DELETE vehicle photo
    public function deletePhoto($vehicleId, $photoId) {
        // Get photo URL to delete file
        $stmt = $this->db->prepare("SELECT photo_url FROM vehicle_photos WHERE id = ? AND vehicle_id = ?");
        $stmt->execute([$photoId, $vehicleId]);
        $photo = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$photo) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Photo not found']);
            return;
        }

        // Delete from DB
        $delStmt = $this->db->prepare("DELETE FROM vehicle_photos WHERE id = ?");
        if ($delStmt->execute([$photoId])) {
            // Delete file
            $filepath = __DIR__ . '/../public' . $photo['photo_url'];
            if (file_exists($filepath)) {
                unlink($filepath);
            }
            
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Photo deleted successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to delete photo']);
        }
    }

    // DELETE vehicle
    public function destroy($id) {
        // Check if vehicle exists
        $checkStmt = $this->db->prepare("SELECT id FROM vehicles WHERE id = ?");
        $checkStmt->execute([$id]);
        if (!$checkStmt->fetch()) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Vehicle not found']);
            return;
        }

        // Check if vehicle is used in any transport assignments
        $usageStmt = $this->db->prepare("SELECT COUNT(*) FROM transport WHERE vehicle_id = ?");
        $usageStmt->execute([$id]);
        if ($usageStmt->fetchColumn() > 0) {
            http_response_code(409);
            echo json_encode(['success' => false, 'error' => 'Cannot delete vehicle because it is assigned to one or more trips.']);
            return;
        }

        $stmt = $this->db->prepare("DELETE FROM vehicles WHERE id = ?");
        if ($stmt->execute([$id])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Vehicle deleted successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to delete vehicle']);
        }
    }
}
