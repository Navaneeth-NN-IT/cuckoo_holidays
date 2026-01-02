<?php

class TransportController {
    private $db;

    public function __construct($db = null) {
        $this->db = $db ?? Database::getConnection();
    }

    // GET transport for trip
    public function getTransport($tripId) {
        $stmt = $this->db->prepare("
            SELECT t.*, v.vehicle_number, v.vehicle_type, v.seating_capacity,
                   d.name as driver_name, d.phone as driver_phone,
                   vo.name as owner_name, vo.owner_type,
                   ad.name as acting_driver_name, ad.phone as acting_driver_phone
            FROM transport t
            LEFT JOIN vehicles v ON t.vehicle_id = v.id
            LEFT JOIN drivers d ON t.driver_id = d.id
            LEFT JOIN vehicle_owners vo ON v.owner_id = vo.id
            LEFT JOIN acting_drivers ad ON t.acting_driver_id = ad.id
            WHERE t.trip_id = ?
        ");
        $stmt->execute([$tripId]);
        $transport = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($transport && $transport['vehicle_id']) {
            $photoStmt = $this->db->prepare("SELECT id, photo_url FROM vehicle_photos WHERE vehicle_id = ?");
            $photoStmt->execute([$transport['vehicle_id']]);
            $transport['vehicle_photos'] = $photoStmt->fetchAll(PDO::FETCH_ASSOC);
        } else if ($transport) {
            $transport['vehicle_photos'] = [];
        }

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $transport]);
    }

    // POST assign transport to trip
    public function assignTransport($tripId) {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['vehicle_id'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Vehicle is required']);
            return;
        }

        // Check if transport already assigned
        $checkStmt = $this->db->prepare("SELECT id FROM transport WHERE trip_id = ?");
        $checkStmt->execute([$tripId]);
        if ($checkStmt->fetch()) {
            http_response_code(409);
            echo json_encode(['success' => false, 'error' => 'Transport already assigned to this trip']);
            return;
        }

        // Check resource availability
        $conflictError = $this->checkResourceAvailability($tripId, $data['vehicle_id'], $data['driver_id'] ?? null, $data['acting_driver_id'] ?? null);
        if ($conflictError) {
            http_response_code(409);
            echo json_encode(['success' => false, 'error' => $conflictError]);
            return;
        }

        $stmt = $this->db->prepare("
            INSERT INTO transport (trip_id, vehicle_id, driver_id, acting_driver_id, rent_cost)
            VALUES (?, ?, ?, ?, ?)
        ");

        if ($stmt->execute([
            $tripId,
            $data['vehicle_id'],
            $data['driver_id'] ?? null,
            $data['acting_driver_id'] ?? null,
            $data['rent_cost'] ?? 0
        ])) {
            http_response_code(201);
            echo json_encode(['success' => true, 'message' => 'Transport assigned successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to assign transport']);
        }
    }

    // PUT update transport details
    public function updateTransport($tripId) {
        $data = json_decode(file_get_contents('php://input'), true);

        // Check resource availability if changing vehicle/driver
        if (isset($data['vehicle_id']) || isset($data['driver_id']) || isset($data['acting_driver_id'])) {
            // Get current assignments to merge with updates
            $currentStmt = $this->db->prepare("SELECT vehicle_id, driver_id, acting_driver_id FROM transport WHERE trip_id = ?");
            $currentStmt->execute([$tripId]);
            $current = $currentStmt->fetch(PDO::FETCH_ASSOC);
            
            if ($current) {
                $vehicleId = $data['vehicle_id'] ?? $current['vehicle_id'];
                // For drivers, check if key exists (could be setting to null)
                $driverId = array_key_exists('driver_id', $data) ? $data['driver_id'] : $current['driver_id'];
                $actingDriverId = array_key_exists('acting_driver_id', $data) ? $data['acting_driver_id'] : $current['acting_driver_id'];

                $conflictError = $this->checkResourceAvailability($tripId, $vehicleId, $driverId, $actingDriverId);
                if ($conflictError) {
                    http_response_code(409);
                    echo json_encode(['success' => false, 'error' => $conflictError]);
                    return;
                }
            }
        }

        $stmt = $this->db->prepare("
            UPDATE transport 
            SET vehicle_id = COALESCE(?, vehicle_id),
                driver_id = COALESCE(?, driver_id),
                acting_driver_id = COALESCE(?, acting_driver_id),
                start_km = COALESCE(?, start_km),
                end_km = COALESCE(?, end_km),
                fuel_litres = COALESCE(?, fuel_litres),
                fuel_price_per_litre = COALESCE(?, fuel_price_per_litre),
                rent_cost = COALESCE(?, rent_cost)
            WHERE trip_id = ?
        ");

        if ($stmt->execute([
            $data['vehicle_id'] ?? null,
            $data['driver_id'] ?? null,
            $data['acting_driver_id'] ?? null,
            $data['start_km'] ?? null,
            $data['end_km'] ?? null,
            $data['fuel_litres'] ?? null,
            $data['fuel_price_per_litre'] ?? null,
            $data['rent_cost'] ?? null,
            $tripId
        ])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Transport updated successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update transport']);
        }
    }

    // GET available vehicles for date range
    public function getAvailableVehicles() {
        $startDate = $_GET['start_date'] ?? null;
        $endDate = $_GET['end_date'] ?? null;

        $sql = "
            SELECT v.*, vo.name as owner_name, vo.owner_type
            FROM vehicles v
            LEFT JOIN vehicle_owners vo ON v.owner_id = vo.id
            WHERE v.is_active = 1
        ";

        $params = [];
        
        if ($startDate && $endDate) {
            $sql .= " AND v.id NOT IN (
                SELECT DISTINCT t.vehicle_id 
                FROM transport t
                JOIN trips tr ON t.trip_id = tr.id
                WHERE tr.start_date <= ? AND tr.end_date >= ?
                AND t.vehicle_id IS NOT NULL
            )";
            $params = [$endDate, $startDate];
        }

        $sql .= " ORDER BY vo.owner_type, v.vehicle_number";

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        $vehicles = $stmt->fetchAll(PDO::FETCH_ASSOC);

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $vehicles]);
    }

    // GET available drivers for date range
    public function getAvailableDrivers() {
        $startDate = $_GET['start_date'] ?? null;
        $endDate = $_GET['end_date'] ?? null;

        $sql = "SELECT * FROM drivers WHERE 1=1";
        $params = [];
        
        if ($startDate && $endDate) {
            $sql .= " AND id NOT IN (
                SELECT DISTINCT t.driver_id 
                FROM transport t
                JOIN trips tr ON t.trip_id = tr.id
                WHERE tr.start_date <= ? AND tr.end_date >= ?
                AND t.driver_id IS NOT NULL
            )";
            $params = [$endDate, $startDate];
        }

        $sql .= " ORDER BY name";

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        $drivers = $stmt->fetchAll(PDO::FETCH_ASSOC);

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $drivers]);
    }

    // GET available acting drivers for date range
    public function getAvailableActingDrivers() {
        $startDate = $_GET['start_date'] ?? null;
        $endDate = $_GET['end_date'] ?? null;

        $sql = "SELECT * FROM acting_drivers WHERE 1=1";
        $params = [];
        
        if ($startDate && $endDate) {
            $sql .= " AND id NOT IN (
                SELECT DISTINCT t.acting_driver_id 
                FROM transport t
                JOIN trips tr ON t.trip_id = tr.id
                WHERE tr.start_date <= ? AND tr.end_date >= ?
                AND t.acting_driver_id IS NOT NULL
            )";
            $params = [$endDate, $startDate];
        }

        $sql .= " ORDER BY name";

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        $actingDrivers = $stmt->fetchAll(PDO::FETCH_ASSOC);

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $actingDrivers]);
    }

    // GET transport summary for reporting
    public function getTransportSummary($tripId) {
        $stmt = $this->db->prepare("
            SELECT t.*, 
                   (fuel_litres * fuel_price_per_litre) as total_fuel_cost,
                   v.vehicle_number, v.vehicle_type, v.fuel_type,
                   d.name as driver_name,
                   vo.name as owner_name, vo.owner_type
            FROM transport t
            LEFT JOIN vehicles v ON t.vehicle_id = v.id
            LEFT JOIN drivers d ON t.driver_id = d.id
            LEFT JOIN vehicle_owners vo ON v.owner_id = vo.id
            WHERE t.trip_id = ?
        ");
        $stmt->execute([$tripId]);
        $summary = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($summary) {
            // Calculate additional metrics
            $summary['total_transport_cost'] = ($summary['total_fuel_cost'] ?? 0) + ($summary['rent_cost'] ?? 0);
            $summary['cost_per_km'] = $summary['total_km'] > 0 ? 
                round($summary['total_transport_cost'] / $summary['total_km'], 2) : 0;
        }

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $summary]);
    }

    // Helper to check if resources are available for the trip duration
    private function checkResourceAvailability($tripId, $vehicleId, $driverId, $actingDriverId) {
        // Get trip dates
        $stmt = $this->db->prepare("SELECT start_date, end_date FROM trips WHERE id = ?");
        $stmt->execute([$tripId]);
        $trip = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$trip) return null;
        
        $startDate = $trip['start_date'];
        $endDate = $trip['end_date'];
        
        // Check Vehicle
        if ($vehicleId) {
            $stmt = $this->db->prepare("
                SELECT tr.trip_name, tr.start_date, tr.end_date 
                FROM transport t
                JOIN trips tr ON t.trip_id = tr.id
                WHERE t.vehicle_id = ? 
                AND tr.id != ? 
                AND tr.status != 'cancelled'
                AND tr.start_date <= ? AND tr.end_date >= ?
            ");
            $stmt->execute([$vehicleId, $tripId, $endDate, $startDate]);
            if ($conflict = $stmt->fetch(PDO::FETCH_ASSOC)) {
                return "Vehicle is already assigned to trip '{$conflict['trip_name']}' ({$conflict['start_date']} to {$conflict['end_date']})";
            }
        }
        
        // Check Driver
        if ($driverId) {
            $stmt = $this->db->prepare("
                SELECT tr.trip_name, tr.start_date, tr.end_date 
                FROM transport t
                JOIN trips tr ON t.trip_id = tr.id
                WHERE t.driver_id = ? 
                AND tr.id != ? 
                AND tr.status != 'cancelled'
                AND tr.start_date <= ? AND tr.end_date >= ?
            ");
            $stmt->execute([$driverId, $tripId, $endDate, $startDate]);
            if ($conflict = $stmt->fetch(PDO::FETCH_ASSOC)) {
                return "Driver is already assigned to trip '{$conflict['trip_name']}' ({$conflict['start_date']} to {$conflict['end_date']})";
            }
        }

        // Check Acting Driver
        if ($actingDriverId) {
            $stmt = $this->db->prepare("
                SELECT tr.trip_name, tr.start_date, tr.end_date 
                FROM transport t
                JOIN trips tr ON t.trip_id = tr.id
                WHERE t.acting_driver_id = ? 
                AND tr.id != ? 
                AND tr.status != 'cancelled'
                AND tr.start_date <= ? AND tr.end_date >= ?
            ");
            $stmt->execute([$actingDriverId, $tripId, $endDate, $startDate]);
            if ($conflict = $stmt->fetch(PDO::FETCH_ASSOC)) {
                return "Acting Driver is already assigned to trip '{$conflict['trip_name']}' ({$conflict['start_date']} to {$conflict['end_date']})";
            }
        }
        
        return null;
    }
}