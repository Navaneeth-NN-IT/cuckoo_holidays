<?php

class TripPlanningController {
    private $db;

    public function __construct($db = null) {
        $this->db = $db ?? Database::getConnection();
    }

    // GET trip itinerary
    public function getItinerary($tripId) {
        $stmt = $this->db->prepare("
            SELECT id, day_number, date, morning_plan, afternoon_plan, evening_plan, notes
            FROM itinerary
            WHERE trip_id = ?
            ORDER BY day_number ASC
        ");
        $stmt->execute([$tripId]);
        $itinerary = $stmt->fetchAll(PDO::FETCH_ASSOC);

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $itinerary]);
    }

    // POST add itinerary day
    public function addItinerary($tripId) {
        $data = json_decode(file_get_contents('php://input'), true);

        $stmt = $this->db->prepare("
            INSERT INTO itinerary (trip_id, day_number, date, morning_plan, afternoon_plan, evening_plan, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");

        if ($stmt->execute([
            $tripId,
            $data['day_number'],
            $data['date'] ?? null,
            $data['morning_plan'] ?? '',
            $data['afternoon_plan'] ?? '',
            $data['evening_plan'] ?? '',
            $data['notes'] ?? ''
        ])) {
            http_response_code(201);
            echo json_encode(['success' => true, 'message' => 'Itinerary added successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to add itinerary']);
        }
    }

    // GET trip places
    public function getPlaces($tripId) {
        $stmt = $this->db->prepare("
            SELECT id, day_number, place_name, entry_ticket_required, notes
            FROM itinerary_places
            WHERE trip_id = ?
            ORDER BY day_number ASC, id ASC
        ");
        $stmt->execute([$tripId]);
        $places = $stmt->fetchAll(PDO::FETCH_ASSOC);

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $places]);
    }

    // POST add place
    public function addPlace($tripId) {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['place_name'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Place name is required']);
            return;
        }

        $stmt = $this->db->prepare("
            INSERT INTO itinerary_places (trip_id, day_number, place_name, entry_ticket_required, notes)
            VALUES (?, ?, ?, ?, ?)
        ");

        if ($stmt->execute([
            $tripId,
            $data['day_number'] ?? 1,
            $data['place_name'],
            $data['entry_ticket_required'] ?? 0,
            $data['notes'] ?? ''
        ])) {
            http_response_code(201);
            echo json_encode(['success' => true, 'message' => 'Place added successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to add place']);
        }
    }

    // GET trip accommodation
    public function getAccommodation($tripId) {
        $stmt = $this->db->prepare("
            SELECT id, hotel_name, room_type, rooms_count, check_in, check_out, notes
            FROM accommodation
            WHERE trip_id = ?
            ORDER BY check_in ASC
        ");
        $stmt->execute([$tripId]);
        $accommodation = $stmt->fetchAll(PDO::FETCH_ASSOC);

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $accommodation]);
    }

    // POST add accommodation
    public function addAccommodation($tripId) {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['hotel_name'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Hotel name is required']);
            return;
        }

        $stmt = $this->db->prepare("
            INSERT INTO accommodation (trip_id, hotel_name, room_type, rooms_count, check_in, check_out, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");

        if ($stmt->execute([
            $tripId,
            $data['hotel_name'],
            $data['room_type'] ?? '',
            $data['rooms_count'] ?? 1,
            $data['check_in'] ?? null,
            $data['check_out'] ?? null,
            $data['notes'] ?? ''
        ])) {
            http_response_code(201);
            echo json_encode(['success' => true, 'message' => 'Accommodation added successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to add accommodation']);
        }
    }

    // GET trip transport
    public function getTransport($tripId) {
        $stmt = $this->db->prepare("
            SELECT t.id, t.vehicle_id, t.driver_id, t.start_km, t.end_km, t.total_km,
                   t.fuel_litres, t.fuel_price_per_litre, t.mileage, t.rent_cost,
                   v.vehicle_number, v.vehicle_type, v.seating_capacity,
                   d.name as driver_name, d.phone as driver_phone,
                   vo.name as owner_name, vo.owner_type
            FROM transport t
            LEFT JOIN vehicles v ON t.vehicle_id = v.id
            LEFT JOIN drivers d ON t.driver_id = d.id
            LEFT JOIN vehicle_owners vo ON v.owner_id = vo.id
            WHERE t.trip_id = ?
        ");
        $stmt->execute([$tripId]);
        $transport = $stmt->fetchAll(PDO::FETCH_ASSOC);

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $transport]);
    }

    // POST assign transport
    public function assignTransport($tripId) {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['vehicle_id'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Vehicle is required']);
            return;
        }

        // Check if vehicle is available (not assigned to another active trip)
        $checkStmt = $this->db->prepare("
            SELECT COUNT(*) as count 
            FROM transport t
            JOIN trips tr ON t.trip_id = tr.id
            WHERE t.vehicle_id = ? AND tr.status IN ('scheduled', 'ongoing')
            AND tr.id != ?
        ");
        $checkStmt->execute([$data['vehicle_id'], $tripId]);
        $result = $checkStmt->fetch(PDO::FETCH_ASSOC);

        if ($result['count'] > 0) {
            http_response_code(409);
            echo json_encode(['success' => false, 'error' => 'Vehicle is already assigned to another active trip']);
            return;
        }

        $stmt = $this->db->prepare("
            INSERT INTO transport (trip_id, vehicle_id, driver_id, start_km, end_km, 
                                 fuel_litres, fuel_price_per_litre, rent_cost)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ");

        if ($stmt->execute([
            $tripId,
            $data['vehicle_id'],
            $data['driver_id'] ?? null,
            $data['start_km'] ?? 0,
            $data['end_km'] ?? 0,
            $data['fuel_litres'] ?? 0,
            $data['fuel_price_per_litre'] ?? 0,
            $data['rent_cost'] ?? 0
        ])) {
            http_response_code(201);
            echo json_encode(['success' => true, 'message' => 'Transport assigned successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to assign transport']);
        }
    }

    // DELETE remove item
    public function deleteItem($type, $id) {
        $tables = [
            'itinerary' => 'itinerary',
            'place' => 'itinerary_places',
            'accommodation' => 'accommodation',
            'transport' => 'transport'
        ];

        if (!isset($tables[$type])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Invalid item type']);
            return;
        }

        $stmt = $this->db->prepare("DELETE FROM {$tables[$type]} WHERE id = ?");
        
        if ($stmt->execute([$id])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => ucfirst($type) . ' deleted successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to delete ' . $type]);
        }
    }
}