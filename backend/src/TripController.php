<?php

require_once __DIR__ . '/EmailService.php';

class TripController {
    private $db;

    public function __construct($db = null) {
        $this->db = $db ?? Database::getConnection();
    }

    // Check and update trip statuses based on time
    private function checkTripStatuses() {
        // Use PHP time (Asia/Kolkata) instead of DB server time
        $currentDateTime = date('Y-m-d H:i:s');
        $currentDate = date('Y-m-d');

        // 1. Find trips that need to be updated to 'ongoing' - using parameterized queries
        $stmt = $this->db->prepare("
            SELECT id, trip_name, start_date, end_date 
            FROM trips 
            WHERE status = 'scheduled' 
            AND (
                (boarding_time IS NOT NULL AND CONCAT(start_date, ' ', boarding_time) <= ?)
                OR 
                (boarding_time IS NULL AND start_date <= ?)
            )
        ");
        $stmt->execute([$currentDateTime, $currentDate]);
        $tripsToUpdate = $stmt->fetchAll(PDO::FETCH_ASSOC);

        if (empty($tripsToUpdate)) {
            return;
        }

        // 2. Update each trip and send emails
        foreach ($tripsToUpdate as $trip) {
            $updateStmt = $this->db->prepare("UPDATE trips SET status = 'ongoing' WHERE id = ?");
            if ($updateStmt->execute([$trip['id']])) {
                $this->sendTripStatusEmail($trip['id'], 'ongoing', $trip);
            }
        }
    }

    // Helper to send status update emails (Queue for Cron Job)
    private function sendTripStatusEmail($tripId, $status, $tripDetails = null) {
        try {
            $stmt = $this->db->prepare("INSERT INTO email_queue (trip_id, status_type) VALUES (?, ?)");
            $stmt->execute([$tripId, $status]);
            return ['queued' => true];
        } catch (Exception $e) {
            error_log("Failed to queue email for trip $tripId: " . $e->getMessage());
            return ['error' => $e->getMessage()];
        }
    }

    // GET all trips
    public function index() {
        $this->checkTripStatuses();

        $stmt = $this->db->prepare("
            SELECT t.id, t.trip_code, t.trip_name, t.package_id, t.start_date, t.end_date,
                   t.total_days, t.total_nights, t.group_size, t.max_participants, t.status, t.pickup_point,
                   t.drop_point, t.created_at, p.package_name, p.destination,
                   pay.total_package_cost, pay.amount_received,
                   (SELECT COUNT(*) FROM trip_participants WHERE trip_id = t.id) as participant_count
            FROM trips t
            LEFT JOIN packages p ON t.package_id = p.id
            LEFT JOIN payments pay ON t.id = pay.trip_id
            WHERE t.trip_name != 'General Gallery'
            ORDER BY t.created_at DESC
        ");
        $stmt->execute();
        $trips = $stmt->fetchAll(PDO::FETCH_ASSOC);

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $trips]);
    }

    // GET single trip
    public function show($id, $user = null) {
        $this->checkTripStatuses();

        // Check permissions if user is provided and not admin
        if ($user && $user->role !== 'admin') {
            $stmt = $this->db->prepare("SELECT 1 FROM trip_participants WHERE trip_id = ? AND user_id = ?");
            $stmt->execute([$id, $user->id]);
            if (!$stmt->fetch()) {
                http_response_code(403);
                echo json_encode(['success' => false, 'error' => 'Forbidden: You are not a member of this trip']);
                return;
            }
        }

        $stmt = $this->db->prepare("
            SELECT t.*, p.package_name, p.destination, p.price_per_head,
                   pay.total_package_cost, pay.amount_received, pay.balance_amount, pay.payment_status,
                   (SELECT COUNT(*) FROM trip_participants WHERE trip_id = t.id) as participant_count
            FROM trips t
            LEFT JOIN packages p ON t.package_id = p.id
            LEFT JOIN payments pay ON t.id = pay.trip_id
            WHERE t.id = ?
        ");
        $stmt->execute([$id]);
        $trip = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$trip) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Trip not found']);
            return;
        }

        // Ensure numeric fields are properly typed
        $trip['total_package_cost'] = floatval($trip['total_package_cost'] ?? 0);
        $trip['amount_received'] = floatval($trip['amount_received'] ?? 0);
        $trip['balance_amount'] = floatval($trip['balance_amount'] ?? 0);
        $trip['max_participants'] = intval($trip['max_participants'] ?? 0);
        $trip['participant_count'] = intval($trip['participant_count'] ?? 0);
        $trip['total_days'] = intval($trip['total_days'] ?? 0);
        $trip['total_nights'] = intval($trip['total_nights'] ?? 0);

        // Calculate cost per person if total cost exists
        // Use max_participants for per-person pricing
        $divisor = ($trip['max_participants'] > 0) ? $trip['max_participants'] : 1;
        
        if ($trip['total_package_cost']) {
            $trip['cost_per_person'] = round($trip['total_package_cost'] / $divisor, 2);
        } else {
            $trip['cost_per_person'] = 0;
        }

        // Check if user has reviewed
        if ($user) {
            $reviewStmt = $this->db->prepare("SELECT 1 FROM trip_reviews WHERE trip_id = ? AND user_id = ?");
            $reviewStmt->execute([$id, $user->id]);
            $trip['has_reviewed'] = (bool)$reviewStmt->fetch();
        }

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $trip]);
    }

    // GET public trip details (for completed trips only)
    public function showPublic($id) {
        $stmt = $this->db->prepare("
            SELECT t.*, p.package_name, p.destination as package_destination, p.price_per_head as package_price_per_head,
                   pay.total_package_cost, pay.amount_received, pay.balance_amount, pay.payment_status,
                   (SELECT COUNT(*) FROM trip_participants WHERE trip_id = t.id) as participant_count
            FROM trips t
            LEFT JOIN packages p ON t.package_id = p.id
            LEFT JOIN payments pay ON t.id = pay.trip_id
            WHERE t.id = ? AND t.status = 'completed'
        ");
        $stmt->execute([$id]);
        $trip = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$trip) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Trip not found or not available for public viewing']);
            return;
        }

        // Calculate cost per person - use max_participants for per-person pricing
        $divisor = ($trip['max_participants'] > 0) ? $trip['max_participants'] : 1;
        
        if ($trip['total_package_cost']) {
            $trip['cost_per_person'] = round($trip['total_package_cost'] / $divisor, 2);
        }

        // Get places visited
        $placesStmt = $this->db->prepare("
            SELECT place_name, day_number, entry_ticket_required, ticket_included_in_package, entry_ticket_cost, notes
            FROM itinerary_places
            WHERE trip_id = ?
            ORDER BY day_number ASC
        ");
        $placesStmt->execute([$id]);
        $trip['places'] = $placesStmt->fetchAll(PDO::FETCH_ASSOC);

        // Get accommodation details
        $accommodationStmt = $this->db->prepare("
            SELECT hotel_name, room_type, rooms_count, charge_amount, check_in, check_out, notes
            FROM accommodation
            WHERE trip_id = ?
            ORDER BY check_in ASC
        ");
        $accommodationStmt->execute([$id]);
        $trip['accommodation'] = $accommodationStmt->fetchAll(PDO::FETCH_ASSOC);

        // Get itinerary
        $itineraryStmt = $this->db->prepare("
            SELECT day_number, date, morning_plan, afternoon_plan, evening_plan, notes
            FROM itinerary
            WHERE trip_id = ?
            ORDER BY day_number ASC
        ");
        $itineraryStmt->execute([$id]);
        $trip['itinerary'] = $itineraryStmt->fetchAll(PDO::FETCH_ASSOC);

        // Get public media
        // Include media that is explicitly public OR uploaded by admin (user_id = 1)
        $mediaStmt = $this->db->prepare("
            SELECT file_type as media_type, file_path, is_thumbnail
            FROM trip_media
            WHERE trip_id = ? AND (is_public = 1 OR user_id = 1)
            ORDER BY is_thumbnail DESC, created_at ASC
        ");
        $mediaStmt->execute([$id]);
        $trip['media'] = $mediaStmt->fetchAll(PDO::FETCH_ASSOC);

        // Get thumbnail
        if (!empty($trip['media'])) {
            $thumbnail = array_filter($trip['media'], function($m) { return $m['is_thumbnail']; });
            if ($thumbnail) {
                $trip['thumbnail'] = reset($thumbnail)['file_path'];
            } else {
                $trip['thumbnail'] = $trip['media'][0]['file_path'];
            }
        }

        // Get reviews
        $reviewsStmt = $this->db->prepare("
            SELECT tr.rating, tr.review, tr.created_at, u.name as user_name
            FROM trip_reviews tr
            JOIN users u ON tr.user_id = u.id
            WHERE tr.trip_id = ?
            ORDER BY tr.created_at DESC
        ");
        $reviewsStmt->execute([$id]);
        $trip['reviews'] = $reviewsStmt->fetchAll(PDO::FETCH_ASSOC);

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $trip]);
    }

    // GET reviews
    public function getReviews($tripId) {
        $stmt = $this->db->prepare("
            SELECT tr.*, u.name as user_name
            FROM trip_reviews tr
            LEFT JOIN users u ON tr.user_id = u.id
            WHERE tr.trip_id = ?
            ORDER BY tr.created_at DESC
        ");
        $stmt->execute([$tripId]);
        $reviews = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $reviews]);
    }

    // POST add review
    public function addReview($tripId, $user = null) {
        $data = json_decode(file_get_contents('php://input'), true);
        
        // If user is passed from auth middleware, use that ID
        $userId = $user ? $user->id : ($data['user_id'] ?? null);
        
        if (empty($userId) || empty($data['rating'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'User ID and rating are required']);
            return;
        }

        $stmt = $this->db->prepare("
            INSERT INTO trip_reviews (trip_id, user_id, rating, review)
            VALUES (?, ?, ?, ?)
        ");
        
        if ($stmt->execute([
            $tripId,
            $userId,
            $data['rating'],
            $data['review'] ?? ''
        ])) {
            http_response_code(201);
            echo json_encode(['success' => true, 'message' => 'Review added successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to add review']);
        }
    }

    // POST create trip
    public function store() {
        try {
            $data = json_decode(file_get_contents('php://input'), true);

            // Validate required fields
            if (empty($data['trip_name']) || empty($data['start_date']) || empty($data['end_date'])) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'Missing required fields']);
                return;
            }

            // Generate unique trip code
            $tripCode = $this->generateTripCode();

            // Calculate days and nights
            $startDate = new DateTime($data['start_date']);
            $endDate = new DateTime($data['end_date']);
            $interval = $startDate->diff($endDate);
            $totalDays = $interval->days + 1;
            $totalNights = $interval->days;

            $stmt = $this->db->prepare("
                INSERT INTO trips (trip_code, trip_name, package_id, start_date, end_date, boarding_time,
                                  total_days, total_nights, group_size, max_participants, status, pickup_point, 
                                  drop_point, emergency_contact, notes)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ");

            if ($stmt->execute([
                $tripCode,
                $data['trip_name'],
                $data['package_id'] ?? null,
                $data['start_date'],
                $data['end_date'],
                $data['boarding_time'] ?? null,
                $totalDays,
                $totalNights,
                $data['group_size'] ?? 1,
                $data['max_participants'] ?? 0,
                $data['status'] ?? 'scheduled',
                $data['pickup_point'] ?? '',
                $data['drop_point'] ?? '',
                $data['emergency_contact'] ?? '',
                $data['notes'] ?? ''
            ])) {
                $id = $this->db->lastInsertId();
                
                // Create payment record if cost provided
                if (!empty($data['total_package_cost'])) {
                    $paymentStmt = $this->db->prepare("
                        INSERT INTO payments (trip_id, total_package_cost, amount_received, payment_status)
                        VALUES (?, ?, ?, ?)
                    ");
                    $paymentStmt->execute([
                        $id,
                        $data['total_package_cost'],
                        $data['amount_received'] ?? 0,
                        'pending'
                    ]);
                }

                // Copy package highlights to itinerary if package selected
                if (!empty($data['package_id'])) {
                    $this->copyPackageItinerary($id, $data['package_id'], $data['start_date']);
                }
                
                http_response_code(201);
                echo json_encode([
                    'success' => true,
                    'message' => 'Trip created successfully',
                    'data' => ['id' => $id, 'trip_code' => $tripCode]
                ]);
            } else {
                throw new Exception("Failed to execute insert statement");
            }
        } catch (Exception $e) {
            error_log("Trip Creation Error: " . $e->getMessage());
            file_put_contents(__DIR__ . '/../logs/trip_errors.log', date('Y-m-d H:i:s') . " - " . $e->getMessage() . "\n", FILE_APPEND);
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Server Error: ' . $e->getMessage()]);
        }
    }

    // Helper to copy package itinerary to trip itinerary
    private function copyPackageItinerary($tripId, $packageId, $startDate) {
        // Fetch package details
        $stmt = $this->db->prepare("SELECT highlights FROM packages WHERE id = ?");
        $stmt->execute([$packageId]);
        $package = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$package || empty($package['highlights'])) return;

        // Parse highlights (assuming they are stored as newline separated text)
        $highlights = array_filter(explode("\n", $package['highlights']));
        
        $currentDate = new DateTime($startDate);
        
        foreach ($highlights as $index => $highlight) {
            $dayNumber = $index + 1;
            $dateStr = $currentDate->format('Y-m-d');
            
            $itineraryStmt = $this->db->prepare("
                INSERT INTO itinerary (trip_id, day_number, date, morning_plan, afternoon_plan, evening_plan, notes)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ");
            
            // We put the highlight text in 'morning_plan' as a default description
            $itineraryStmt->execute([
                $tripId,
                $dayNumber,
                $dateStr,
                trim($highlight),
                '',
                '',
                ''
            ]);
            
            $currentDate->modify('+1 day');
        }
    }



    // PUT update trip
    public function update($id) {
        $data = json_decode(file_get_contents('php://input'), true);

        // Check if trip exists and get current data
        $checkStmt = $this->db->prepare("SELECT * FROM trips WHERE id = ?");
        $checkStmt->execute([$id]);
        $currentTrip = $checkStmt->fetch(PDO::FETCH_ASSOC);

        if (!$currentTrip) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Trip not found']);
            return;
        }

        // Determine dates to use for calculation
        $startDateStr = $data['start_date'] ?? $currentTrip['start_date'];
        $endDateStr = $data['end_date'] ?? $currentTrip['end_date'];

        // Recalculate days if either date is present in the update or if we have both from DB
        $totalDays = null;
        $totalNights = null;
        
        if ($startDateStr && $endDateStr) {
            try {
                $startDate = new DateTime($startDateStr);
                $endDate = new DateTime($endDateStr);
                $interval = $startDate->diff($endDate);
                $totalDays = $interval->days + 1;
                $totalNights = $interval->days;
            } catch (Exception $e) {
                // Keep existing values if date parsing fails
                $totalDays = $currentTrip['total_days'];
                $totalNights = $currentTrip['total_nights'];
            }
        }

        $stmt = $this->db->prepare("
            UPDATE trips 
            SET trip_name = COALESCE(?, trip_name),
                package_id = COALESCE(?, package_id),
                start_date = COALESCE(?, start_date),
                end_date = COALESCE(?, end_date),
                boarding_time = COALESCE(?, boarding_time),
                total_days = COALESCE(?, total_days),
                total_nights = COALESCE(?, total_nights),
                group_size = COALESCE(?, group_size),
                max_participants = COALESCE(?, max_participants),
                status = COALESCE(?, status),
                pickup_point = COALESCE(?, pickup_point),
                drop_point = COALESCE(?, drop_point),
                emergency_contact = COALESCE(?, emergency_contact),
                notes = COALESCE(?, notes)
            WHERE id = ?
        ");

        if ($stmt->execute([
            $data['trip_name'] ?? null,
            $data['package_id'] ?? null,
            $data['start_date'] ?? null,
            $data['end_date'] ?? null,
            $data['boarding_time'] ?? null,
            $totalDays,
            $totalNights,
            $data['group_size'] ?? null,
            $data['max_participants'] ?? null,
            $data['status'] ?? null,
            $data['pickup_point'] ?? null,
            $data['drop_point'] ?? null,
            $data['emergency_contact'] ?? null,
            $data['notes'] ?? null,
            $id
        ])) {
            // Update payment if provided
            if (isset($data['total_package_cost']) || isset($data['amount_received'])) {
                $this->updatePaymentInternal($id, $data);
            }
            
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Trip updated successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update trip']);
        }
    }

    // Internal method to update payment
    private function updatePaymentInternal($tripId, $data) {
        $paymentStmt = $this->db->prepare("SELECT id FROM payments WHERE trip_id = ?");
        $paymentStmt->execute([$tripId]);
        $paymentExists = $paymentStmt->fetch();

        $totalCost = $data['total_package_cost'] ?? null;

        if ($paymentExists) {
            $stmt = $this->db->prepare("
                UPDATE payments 
                SET total_package_cost = COALESCE(?, total_package_cost),
                    amount_received = COALESCE(?, amount_received)
                WHERE trip_id = ?
            ");
            $stmt->execute([
                $totalCost,
                $data['amount_received'] ?? null,
                $tripId
            ]);
        } else if (isset($data['total_package_cost'])) {
            $stmt = $this->db->prepare("
                INSERT INTO payments (trip_id, total_package_cost, amount_received)
                VALUES (?, ?, ?)
            ");
            $stmt->execute([
                $tripId,
                $data['total_package_cost'],
                $data['amount_received'] ?? 0
            ]);
        }

        // If total cost is updated, recalculate and update member payments
        if ($totalCost !== null) {
            $this->recalculateMemberPayments($tripId, $totalCost);
        }
    }

    // Recalculate member payments based on total cost and group size
    private function recalculateMemberPayments($tripId, $totalCost) {
        // Get group size
        $stmt = $this->db->prepare("SELECT group_size FROM trips WHERE id = ?");
        $stmt->execute([$tripId]);
        $trip = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$trip || $trip['group_size'] <= 0) return;

        $costPerPerson = round($totalCost / $trip['group_size'], 2);

        // Update all existing member payments
        $updateStmt = $this->db->prepare("
            UPDATE member_payments 
            SET amount_to_pay = ? 
            WHERE trip_id = ?
        ");
        $updateStmt->execute([$costPerPerson, $tripId]);
    }

    // DELETE trip
    public function destroy($id) {
        // Check if trip exists
        $checkStmt = $this->db->prepare("SELECT id FROM trips WHERE id = ?");
        $checkStmt->execute([$id]);
        if (!$checkStmt->fetch()) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Trip not found']);
            return;
        }

        try {
            $this->db->beginTransaction();

            // Delete related records in order to avoid FK constraints
            $tables = [
                'trip_participants',
                'itinerary',
                'itinerary_places',
                'accommodation',
                'food_plans',
                'transport',
                'expenses',
                'payments',
                'activities',
                'trip_media',
                'trip_reviews',
                'email_queue'
            ];

            foreach ($tables as $table) {
                $stmt = $this->db->prepare("DELETE FROM $table WHERE trip_id = ?");
                $stmt->execute([$id]);
            }

            // Finally delete the trip
            $stmt = $this->db->prepare("DELETE FROM trips WHERE id = ?");
            $stmt->execute([$id]);

            $this->db->commit();

            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Trip and all related records deleted successfully']);
        } catch (Exception $e) {
            $this->db->rollBack();
            error_log("Failed to delete trip $id: " . $e->getMessage());
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to delete trip: ' . $e->getMessage()]);
        }
    }

    // Generate unique trip code
    private function generateTripCode() {
        $characters = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        do {
            $code = '';
            for ($i = 0; $i < 6; $i++) {
                $code .= $characters[rand(0, strlen($characters) - 1)];
            }
            // Check uniqueness
            $stmt = $this->db->prepare("SELECT id FROM trips WHERE trip_code = ?");
            $stmt->execute([$code]);
        } while ($stmt->fetch());
        
        return $code;
    }

    // PATCH update trip status
    public function updateStatus($id) {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['status'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Status is required']);
            return;
        }

        $validStatuses = ['scheduled', 'ongoing', 'completed', 'cancelled'];
        if (!in_array($data['status'], $validStatuses)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Invalid status']);
            return;
        }

        $completionTime = ($data['status'] === 'completed') ? date('Y-m-d H:i:s') : null;
        
        $stmt = $this->db->prepare("UPDATE trips SET status = ?, completion_time = ? WHERE id = ?");
        $success = $stmt->execute([$data['status'], $completionTime, $id]);

        if ($success) {
            
            // Send email notifications
            $emailResult = $this->sendTripStatusEmail($id, $data['status']);

            http_response_code(200);
            echo json_encode([
                'success' => true, 
                'message' => 'Trip status updated successfully',
                'email_status' => $emailResult ?? null
            ]);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update status']);
        }
    }

    // POST leave trip (user initiated)
    public function leaveTrip($tripId, $userId) {
        // Find participant ID
        $stmt = $this->db->prepare("SELECT id FROM trip_participants WHERE trip_id = ? AND user_id = ?");
        $stmt->execute([$tripId, $userId]);
        $participant = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$participant) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'You are not a participant of this trip']);
            return;
        }

        // Reuse removeParticipant logic
        $this->removeParticipant($tripId, $participant['id']);
    }

    // DELETE remove participant
    public function removeParticipant($tripId, $participantId) {
        // 1. Get user_id and trip_id
        $stmt = $this->db->prepare("SELECT user_id FROM trip_participants WHERE id = ? AND trip_id = ?");
        $stmt->execute([$participantId, $tripId]);
        $participant = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$participant) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Participant not found']);
            return;
        }
        
        $userId = $participant['user_id'];

        try {
            $this->db->beginTransaction();

            // 2. Remove from trip_participants
            $deleteStmt = $this->db->prepare("DELETE FROM trip_participants WHERE id = ?");
            $deleteStmt->execute([$participantId]);

            // 3. Remove food preferences for this trip
            $deletePrefsStmt = $this->db->prepare("
                DELETE FROM food_preferences 
                WHERE user_id = ? 
                AND food_plan_id IN (SELECT id FROM food_plans WHERE trip_id = ?)
            ");
            $deletePrefsStmt->execute([$userId, $tripId]);

            // 4. Remove from member_payments
            $deletePaymentStmt = $this->db->prepare("DELETE FROM member_payments WHERE trip_id = ? AND user_id = ?");
            $deletePaymentStmt->execute([$tripId, $userId]);

            // 5. Update group size in trips table
            $updateTripStmt = $this->db->prepare("UPDATE trips SET group_size = group_size - 1 WHERE id = ? AND group_size > 0");
            $updateTripStmt->execute([$tripId]);

            // 6. Recalculate payments for remaining members
            $paymentStmt = $this->db->prepare("SELECT total_package_cost FROM payments WHERE trip_id = ?");
            $paymentStmt->execute([$tripId]);
            $payment = $paymentStmt->fetch(PDO::FETCH_ASSOC);
            
            if ($payment && $payment['total_package_cost'] > 0) {
                $this->recalculateMemberPayments($tripId, $payment['total_package_cost']);
            }

            $this->db->commit();

            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Participant removed and related data updated']);

        } catch (Exception $e) {
            $this->db->rollBack();
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to remove participant: ' . $e->getMessage()]);
        }
    }

    // GET trip participants
    public function getParticipants($tripId, $user = null) {
        // If user is provided and not admin, check if they are a participant
        if ($user && $user->role !== 'admin') {
            $stmt = $this->db->prepare("SELECT id FROM trip_participants WHERE trip_id = ? AND user_id = ?");
            $stmt->execute([$tripId, $user->id]);
            if (!$stmt->fetch()) {
                http_response_code(403);
                echo json_encode(['success' => false, 'error' => 'Forbidden']);
                return;
            }
        }

        $stmt = $this->db->prepare("
            SELECT tp.id, tp.user_id, tp.role_in_trip, tp.room_sharing, tp.joined_at, tp.emergency_contact,
                   u.name, u.phone, u.email
            FROM trip_participants tp
            JOIN users u ON tp.user_id = u.id
            WHERE tp.trip_id = ?
            ORDER BY tp.role_in_trip DESC, tp.joined_at ASC
        ");
        $stmt->execute([$tripId]);
        $participants = $stmt->fetchAll(PDO::FETCH_ASSOC);

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $participants]);
    }

    // POST add participant
    public function addParticipant($tripId) {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['user_id'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'User ID is required']);
            return;
        }

        // Check if user already in trip
        $checkStmt = $this->db->prepare("SELECT id FROM trip_participants WHERE trip_id = ? AND user_id = ?");
        $checkStmt->execute([$tripId, $data['user_id']]);
        if ($checkStmt->fetch()) {
            http_response_code(409);
            echo json_encode(['success' => false, 'error' => 'User already in this trip']);
            return;
        }

        // Check if leader role already exists
        if (($data['role_in_trip'] ?? 'member') === 'leader') {
            $leaderStmt = $this->db->prepare("SELECT id FROM trip_participants WHERE trip_id = ? AND role_in_trip = 'leader'");
            $leaderStmt->execute([$tripId]);
            if ($leaderStmt->fetch()) {
                http_response_code(409);
                echo json_encode(['success' => false, 'error' => 'Trip already has a leader']);
                return;
            }
        }

        // Validate Emergency Contact if provided
        if (!empty($data['emergency_contact'])) {
            $emergencyContact = $data['emergency_contact'];
            $userId = $data['user_id'];

            // Validation 1: Check if same as user's own phone
            $userStmt = $this->db->prepare("SELECT phone FROM users WHERE id = ?");
            $userStmt->execute([$userId]);
            $userData = $userStmt->fetch(PDO::FETCH_ASSOC);
            
            if ($userData && $userData['phone'] === $emergencyContact) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'Emergency contact cannot be your own phone number']);
                return;
            }

            // Validation 2: Check if matches any other trip member's phone
            $memberStmt = $this->db->prepare("
                SELECT u.phone 
                FROM trip_participants tp
                JOIN users u ON tp.user_id = u.id
                WHERE tp.trip_id = ? AND u.id != ?
            ");
            $memberStmt->execute([$tripId, $userId]);
            $otherMembers = $memberStmt->fetchAll(PDO::FETCH_COLUMN);

            if (in_array($emergencyContact, $otherMembers)) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'Emergency contact cannot be another trip member']);
                return;
            }
        }

        $stmt = $this->db->prepare("
            INSERT INTO trip_participants (trip_id, user_id, role_in_trip, room_sharing, emergency_contact)
            VALUES (?, ?, ?, ?, ?)
        ");

        if ($stmt->execute([
            $tripId,
            $data['user_id'],
            $data['role_in_trip'] ?? 'member',
            $data['room_sharing'] ?? '',
            $data['emergency_contact'] ?? null
        ])) {
            // Initialize member payment record
            $this->initializeMemberPayment($tripId, $data['user_id']);

            http_response_code(201);
            echo json_encode(['success' => true, 'message' => 'Participant added successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to add participant']);
        }
    }

    // Update participant role
    public function updateParticipantRole($tripId, $participantId) {
        $data = json_decode(file_get_contents('php://input'), true);
        $newRole = $data['role_in_trip'] ?? null;

        if (!in_array($newRole, ['member', 'leader'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Invalid role']);
            return;
        }

        // If changing to leader, check if another leader exists
        if ($newRole === 'leader') {
            $leaderStmt = $this->db->prepare("
                SELECT id FROM trip_participants 
                WHERE trip_id = ? AND role_in_trip = 'leader' AND id != ?
            ");
            $leaderStmt->execute([$tripId, $participantId]);
            if ($leaderStmt->fetch()) {
                http_response_code(409);
                echo json_encode(['success' => false, 'error' => 'Trip already has a leader']);
                return;
            }
        }

        $stmt = $this->db->prepare("
            UPDATE trip_participants 
            SET role_in_trip = ? 
            WHERE id = ? AND trip_id = ?
        ");

        if ($stmt->execute([$newRole, $participantId, $tripId])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Role updated successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update role']);
        }
    }

    // Update participant details (emergency contact)
    public function updateParticipantDetails($tripId, $participantId, $user) {
        $data = json_decode(file_get_contents('php://input'), true);
        
        // Verify ownership or admin
        $userId = $user->id;
        if ($user->role !== 'admin') {
            $stmt = $this->db->prepare("SELECT user_id FROM trip_participants WHERE id = ? AND trip_id = ?");
            $stmt->execute([$participantId, $tripId]);
            $participant = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if (!$participant || $participant['user_id'] != $user->id) {
                http_response_code(403);
                echo json_encode(['success' => false, 'error' => 'Forbidden']);
                return;
            }
            $userId = $participant['user_id'];
        } else {
            // If admin, get user_id from participant
            $stmt = $this->db->prepare("SELECT user_id FROM trip_participants WHERE id = ?");
            $stmt->execute([$participantId]);
            $participant = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($participant) {
                $userId = $participant['user_id'];
            }
        }

        $updates = [];
        $params = [];

        if (isset($data['emergency_contact'])) {
            $emergencyContact = $data['emergency_contact'];

            // Validation 1: Check if same as user's own phone
            $userStmt = $this->db->prepare("SELECT phone FROM users WHERE id = ?");
            $userStmt->execute([$userId]);
            $userData = $userStmt->fetch(PDO::FETCH_ASSOC);
            
            if ($userData && $userData['phone'] === $emergencyContact) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'Emergency contact cannot be your own phone number']);
                return;
            }

            // Validation 2: Check if matches any other trip member's phone
            $memberStmt = $this->db->prepare("
                SELECT u.phone 
                FROM trip_participants tp
                JOIN users u ON tp.user_id = u.id
                WHERE tp.trip_id = ? AND u.id != ?
            ");
            $memberStmt->execute([$tripId, $userId]);
            $otherMembers = $memberStmt->fetchAll(PDO::FETCH_COLUMN);

            if (in_array($emergencyContact, $otherMembers)) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'Emergency contact cannot be another trip member']);
                return;
            }

            $updates[] = "emergency_contact = ?";
            $params[] = $emergencyContact;
        }

        if (empty($updates)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'No fields to update']);
            return;
        }

        $params[] = $participantId;
        $params[] = $tripId;

        $sql = "UPDATE trip_participants SET " . implode(', ', $updates) . " WHERE id = ? AND trip_id = ?";
        $stmt = $this->db->prepare($sql);

        if ($stmt->execute($params)) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Details updated successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update details']);
        }
    }

    // Initialize payment record for new member
    private function initializeMemberPayment($tripId, $userId) {
        // Get trip cost details
        $stmt = $this->db->prepare("
            SELECT t.group_size, p.total_package_cost 
            FROM trips t 
            LEFT JOIN payments p ON t.id = p.trip_id 
            WHERE t.id = ?
        ");
        $stmt->execute([$tripId]);
        $trip = $stmt->fetch(PDO::FETCH_ASSOC);

        $amountToPay = 0;
        if ($trip && $trip['total_package_cost'] && $trip['group_size'] > 0) {
            $amountToPay = round($trip['total_package_cost'] / $trip['group_size'], 2);
        }

        $insertStmt = $this->db->prepare("
            INSERT INTO member_payments (trip_id, user_id, amount_to_pay, amount_paid, payment_status)
            VALUES (?, ?, ?, 0, 'pending')
            ON DUPLICATE KEY UPDATE amount_to_pay = VALUES(amount_to_pay)
        ");
        $insertStmt->execute([$tripId, $userId, $amountToPay]);
    }

    // PUT update trip payment
    public function updatePayment($tripId) {
        $data = json_decode(file_get_contents('php://input'), true);

        // Check if trip exists
        $checkStmt = $this->db->prepare("SELECT id FROM trips WHERE id = ?");
        $checkStmt->execute([$tripId]);
        if (!$checkStmt->fetch()) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Trip not found']);
            return;
        }

        // Check if payment record exists
        $paymentStmt = $this->db->prepare("SELECT id FROM payments WHERE trip_id = ?");
        $paymentStmt->execute([$tripId]);
        $paymentExists = $paymentStmt->fetch();

        if ($paymentExists) {
            // Update existing payment
            $stmt = $this->db->prepare("
                UPDATE payments 
                SET total_package_cost = COALESCE(?, total_package_cost),
                    amount_received = COALESCE(?, amount_received),
                    payment_status = COALESCE(?, payment_status)
                WHERE trip_id = ?
            ");
            $success = $stmt->execute([
                $data['total_package_cost'] ?? null,
                $data['amount_received'] ?? null,
                $data['payment_status'] ?? null,
                $tripId
            ]);
        } else {
            // Create new payment record
            $stmt = $this->db->prepare("
                INSERT INTO payments (trip_id, total_package_cost, amount_received, payment_status)
                VALUES (?, ?, ?, ?)
            ");
            $success = $stmt->execute([
                $tripId,
                $data['total_package_cost'] ?? 0,
                $data['amount_received'] ?? 0,
                $data['payment_status'] ?? 'pending'
            ]);
        }

        if ($success) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Payment updated successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update payment']);
        }
    }

    // GET trip places
    public function getPlaces($tripId) {
        $stmt = $this->db->prepare("
            SELECT ip.id, ip.trip_id, ip.day_number, ip.place_name, ip.entry_ticket_required, ip.ticket_included_in_package, ip.entry_ticket_cost, ip.notes, ip.created_at,
                   0 AS ticket_items_total,
                   0 AS ticket_items_count
            FROM itinerary_places ip
            WHERE ip.trip_id = ?
            ORDER BY ip.day_number ASC
        ");
        
        if (!$stmt->execute([$tripId])) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to fetch places: ' . $stmt->error]);
            return;
        }
        
        $places = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Try to get line-item counts if place_expenses table exists
        $checkTableStmt = $this->db->prepare("SELECT 1 FROM place_expenses LIMIT 1");
        if ($checkTableStmt && $checkTableStmt->execute()) {
            foreach ($places as &$place) {
                $countStmt = $this->db->prepare("SELECT COALESCE(SUM(amount), 0) as total, COUNT(*) as count FROM place_expenses WHERE place_id = ?");
                $countStmt->execute([$place['id']]);
                $counts = $countStmt->fetch(PDO::FETCH_ASSOC);
                $place['ticket_items_total'] = $counts['total'] ?? 0;
                $place['ticket_items_count'] = $counts['count'] ?? 0;
            }
        }

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $places]);
    }

    // POST add place
    public function addPlace($tripId) {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['place_name']) || empty($data['day_number'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Place name and day number are required']);
            return;
        }

        $stmt = $this->db->prepare("
            INSERT INTO itinerary_places (trip_id, day_number, place_name, entry_ticket_required, ticket_included_in_package, entry_ticket_cost, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");

        if ($stmt->execute([
            $tripId,
            $data['day_number'],
            $data['place_name'],
            $data['entry_ticket_required'] ?? 0,
            $data['ticket_included_in_package'] ?? 0,
            $data['entry_ticket_cost'] ?? 0,
            $data['notes'] ?? ''
        ])) {
            http_response_code(201);
            echo json_encode(['success' => true, 'message' => 'Place added successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to add place']);
        }
    }

    // PUT update place (cost and details)
    public function updatePlace($tripId, $placeId) {
        $data = json_decode(file_get_contents('php://input'), true);

        $stmt = $this->db->prepare("
            UPDATE itinerary_places
            SET day_number = COALESCE(?, day_number),
                place_name = COALESCE(?, place_name),
                entry_ticket_required = COALESCE(?, entry_ticket_required),
                ticket_included_in_package = COALESCE(?, ticket_included_in_package),
                entry_ticket_cost = COALESCE(?, entry_ticket_cost),
                notes = COALESCE(?, notes)
            WHERE id = ? AND trip_id = ?
        ");

        $ok = $stmt->execute([
            $data['day_number'] ?? null,
            $data['place_name'] ?? null,
            isset($data['entry_ticket_required']) ? (int)$data['entry_ticket_required'] : null,
            isset($data['ticket_included_in_package']) ? (int)$data['ticket_included_in_package'] : null,
            $data['entry_ticket_cost'] ?? null,
            $data['notes'] ?? null,
            $placeId,
            $tripId
        ]);

        if ($ok) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Place updated successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update place']);
        }
    }

    // DELETE remove place
    public function removePlace($tripId, $placeId) {
        $stmt = $this->db->prepare("DELETE FROM itinerary_places WHERE id = ? AND trip_id = ?");
        if ($stmt->execute([$placeId, $tripId])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Place removed successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to remove place']);
        }
    }

    // Line items for place expenses
    public function getPlaceExpenses($tripId, $placeId) {
        $stmt = $this->db->prepare("SELECT id, place_id, trip_id, amount, description, expense_date, created_at FROM place_expenses WHERE trip_id = ? AND place_id = ? ORDER BY created_at DESC");
        $stmt->execute([$tripId, $placeId]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $rows]);
    }

    public function addPlaceExpense($tripId, $placeId) {
        $data = json_decode(file_get_contents('php://input'), true);
        if (!isset($data['amount'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Amount is required']);
            return;
        }
        $stmt = $this->db->prepare("INSERT INTO place_expenses (trip_id, place_id, amount, description, expense_date) VALUES (?, ?, ?, ?, ?)");
        $ok = $stmt->execute([$tripId, $placeId, $data['amount'], $data['description'] ?? null, $data['expense_date'] ?? null]);
        if ($ok) { echo json_encode(['success' => true, 'message' => 'Place expense added']); }
        else { http_response_code(500); echo json_encode(['success' => false, 'error' => 'Failed to add place expense']); }
    }

    public function removePlaceExpense($tripId, $placeId, $expenseId) {
        $stmt = $this->db->prepare("DELETE FROM place_expenses WHERE id = ? AND trip_id = ? AND place_id = ?");
        $ok = $stmt->execute([$expenseId, $tripId, $placeId]);
        if ($ok) { echo json_encode(['success' => true, 'message' => 'Place expense removed']); }
        else { http_response_code(500); echo json_encode(['success' => false, 'error' => 'Failed to remove place expense']); }
    }

    // GET trip accommodation
    public function getAccommodation($tripId) {
        $stmt = $this->db->prepare("
            SELECT a.id, a.trip_id, a.hotel_name, a.room_type, a.rooms_count, a.charge_amount, a.check_in, a.check_out, a.notes, a.created_at,
                   0 AS charge_items_total,
                   0 AS charge_items_count
            FROM accommodation a
            WHERE a.trip_id = ?
            ORDER BY a.check_in ASC
        ");
        
        if (!$stmt->execute([$tripId])) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to fetch accommodation: ' . $stmt->error]);
            return;
        }
        
        $accommodation = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Try to get line-item counts if accommodation_charges table exists
        $checkTableStmt = $this->db->prepare("SELECT 1 FROM accommodation_charges LIMIT 1");
        $hasChargesTable = $checkTableStmt && $checkTableStmt->execute();

        foreach ($accommodation as &$hotel) {
            if ($hasChargesTable) {
                $countStmt = $this->db->prepare("SELECT COALESCE(SUM(amount), 0) as total, COUNT(*) as count FROM accommodation_charges WHERE accommodation_id = ?");
                $countStmt->execute([$hotel['id']]);
                $counts = $countStmt->fetch(PDO::FETCH_ASSOC);
                $hotel['charge_items_total'] = $counts['total'] ?? 0;
                $hotel['charge_items_count'] = $counts['count'] ?? 0;
            }

            // Fetch photos
            $photoStmt = $this->db->prepare("SELECT id, photo_path FROM accommodation_photos WHERE accommodation_id = ?");
            $photoStmt->execute([$hotel['id']]);
            $hotel['photos'] = $photoStmt->fetchAll(PDO::FETCH_ASSOC);
        }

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
            INSERT INTO accommodation (trip_id, hotel_name, room_type, rooms_count, charge_amount, check_in, check_out, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ");

        if (!$stmt) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Prepare failed: ' . $this->db->error]);
            return;
        }

        $ok = $stmt->execute([
            $tripId,
            $data['hotel_name'],
            $data['room_type'] ?? '',
            $data['rooms_count'] ?? 1,
            $data['charge_amount'] ?? 0,
            $data['check_in'] ?? null,
            $data['check_out'] ?? null,
            $data['notes'] ?? ''
        ]);

        if ($ok) {
            http_response_code(201);
            echo json_encode(['success' => true, 'message' => 'Accommodation added successfully', 'id' => $this->db->lastInsertId()]);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to add accommodation: ' . $stmt->error]);
        }
    }

    // PUT update accommodation (charges and details)
    public function updateAccommodation($tripId, $accommodationId) {
        $data = json_decode(file_get_contents('php://input'), true);

        $stmt = $this->db->prepare("
            UPDATE accommodation
            SET hotel_name = COALESCE(?, hotel_name),
                room_type = COALESCE(?, room_type),
                rooms_count = COALESCE(?, rooms_count),
                charge_amount = COALESCE(?, charge_amount),
                check_in = COALESCE(?, check_in),
                check_out = COALESCE(?, check_out),
                notes = COALESCE(?, notes)
            WHERE id = ? AND trip_id = ?
        ");

        $ok = $stmt->execute([
            $data['hotel_name'] ?? null,
            $data['room_type'] ?? null,
            $data['rooms_count'] ?? null,
            $data['charge_amount'] ?? null,
            $data['check_in'] ?? null,
            $data['check_out'] ?? null,
            $data['notes'] ?? null,
            $accommodationId,
            $tripId
        ]);

        if ($ok) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Accommodation updated successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update accommodation']);
        }
    }

    // Line items for accommodation charges
    public function getAccommodationCharges($tripId, $accommodationId) {
        $stmt = $this->db->prepare("SELECT id, accommodation_id, trip_id, amount, description, charge_date, created_at FROM accommodation_charges WHERE trip_id = ? AND accommodation_id = ? ORDER BY created_at DESC");
        $stmt->execute([$tripId, $accommodationId]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $rows]);
    }

    public function addAccommodationCharge($tripId, $accommodationId) {
        $data = json_decode(file_get_contents('php://input'), true);
        if (!isset($data['amount'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Amount is required']);
            return;
        }
        $stmt = $this->db->prepare("INSERT INTO accommodation_charges (trip_id, accommodation_id, amount, description, charge_date) VALUES (?, ?, ?, ?, ?)");
        $ok = $stmt->execute([$tripId, $accommodationId, $data['amount'], $data['description'] ?? null, $data['charge_date'] ?? null]);
        if ($ok) { echo json_encode(['success' => true, 'message' => 'Accommodation charge added']); }
        else { http_response_code(500); echo json_encode(['success' => false, 'error' => 'Failed to add accommodation charge']); }
    }

    public function removeAccommodationCharge($tripId, $accommodationId, $chargeId) {
        $stmt = $this->db->prepare("DELETE FROM accommodation_charges WHERE id = ? AND trip_id = ? AND accommodation_id = ?");
        $ok = $stmt->execute([$chargeId, $tripId, $accommodationId]);
        if ($ok) { echo json_encode(['success' => true, 'message' => 'Accommodation charge removed']); }
        else { http_response_code(500); echo json_encode(['success' => false, 'error' => 'Failed to remove accommodation charge']); }
    }

    // DELETE remove accommodation
    public function removeAccommodation($tripId, $accommodationId) {
        $stmt = $this->db->prepare("DELETE FROM accommodation WHERE id = ? AND trip_id = ?");
        if ($stmt->execute([$accommodationId, $tripId])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Accommodation removed successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to remove accommodation']);
        }
    }

    public function uploadAccommodationPhoto($tripId, $accommodationId) {
        if (!isset($_FILES['photo'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'No photo uploaded']);
            return;
        }

        $file = $_FILES['photo'];
        $uploadDir = __DIR__ . '/../public/uploads/accommodation/';
        if (!file_exists($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }

        $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        $allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
        
        if (!in_array($extension, $allowedExtensions)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Invalid file type']);
            return;
        }

        $fileName = uniqid() . '_' . basename($file['name']);
        $targetPath = $uploadDir . $fileName;

        if (move_uploaded_file($file['tmp_name'], $targetPath)) {
            $relativePath = 'uploads/accommodation/' . $fileName;
            $stmt = $this->db->prepare("INSERT INTO accommodation_photos (accommodation_id, photo_path) VALUES (?, ?)");
            if ($stmt->execute([$accommodationId, $relativePath])) {
                http_response_code(200);
                echo json_encode(['success' => true, 'message' => 'Photo uploaded successfully', 'path' => $relativePath]);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'error' => 'Failed to save photo to database']);
            }
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to move uploaded file']);
        }
    }

    public function removeAccommodationPhoto($tripId, $accommodationId, $photoId) {
        // First get the path to delete the file
        $stmt = $this->db->prepare("SELECT photo_path FROM accommodation_photos WHERE id = ? AND accommodation_id = ?");
        $stmt->execute([$photoId, $accommodationId]);
        $photo = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($photo) {
            $filePath = __DIR__ . '/../public/' . $photo['photo_path'];
            if (file_exists($filePath)) {
                unlink($filePath);
            }

            $delStmt = $this->db->prepare("DELETE FROM accommodation_photos WHERE id = ?");
            if ($delStmt->execute([$photoId])) {
                http_response_code(200);
                echo json_encode(['success' => true, 'message' => 'Photo removed successfully']);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'error' => 'Failed to remove photo record']);
            }
        } else {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Photo not found']);
        }
    }

    // GET completed trips for public listing
    public function getCompletedTrips() {
        try {
            $stmt = $this->db->prepare("
                SELECT t.id, t.trip_code, t.trip_name, t.start_date, t.end_date,
                       t.total_days, t.total_nights, t.group_size, t.created_at,
                       p.package_name, p.destination, p.package_type, p.price_per_head,
                       pay.total_package_cost
                FROM trips t
                LEFT JOIN packages p ON t.package_id = p.id
                LEFT JOIN payments pay ON t.id = pay.trip_id
                WHERE t.status = 'completed' AND t.trip_name != 'General Gallery'
                ORDER BY t.end_date DESC
            ");
            $stmt->execute();
            $trips = $stmt->fetchAll(PDO::FETCH_ASSOC);

            // Calculate cost per person for each trip
            foreach ($trips as &$trip) {
                if (isset($trip['total_package_cost']) && isset($trip['group_size']) && $trip['group_size'] > 0) {
                    $trip['cost_per_person'] = round($trip['total_package_cost'] / $trip['group_size'], 2);
                }
                
                // Get thumbnail - try to find a public image
                // We use a separate query to be safe against schema variations (is_thumbnail vs is_public)
                $trip['thumbnail'] = 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80';
                
                try {
                    // Check if is_public column exists by trying to select it
                    // Include media that is explicitly public OR uploaded by admin (user_id = 1)
                    $mediaStmt = $this->db->prepare("SELECT file_path FROM trip_media WHERE trip_id = ? AND (is_public = 1 OR user_id = 1) LIMIT 1");
                    $mediaStmt->execute([$trip['id']]);
                    $media = $mediaStmt->fetch(PDO::FETCH_ASSOC);
                    if ($media) {
                        $trip['thumbnail'] = $media['file_path'];
                    }
                } catch (Exception $e) {
                    // Ignore error if column doesn't exist
                }
            }

            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $trips]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
        }
    }

    // GET trip itinerary
    public function getItinerary($tripId) {
        $stmt = $this->db->prepare("
            SELECT id, trip_id, day_number, date, morning_plan, afternoon_plan, evening_plan, notes, created_at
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

        if (empty($data['day_number'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Day number is required']);
            return;
        }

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
            echo json_encode(['success' => true, 'message' => 'Itinerary day added successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to add itinerary day']);
        }
    }

    // PUT update itinerary day
    public function updateItinerary($tripId, $itineraryId) {
        $data = json_decode(file_get_contents('php://input'), true);

        $stmt = $this->db->prepare("
            UPDATE itinerary
            SET day_number = COALESCE(?, day_number),
                date = COALESCE(?, date),
                morning_plan = COALESCE(?, morning_plan),
                afternoon_plan = COALESCE(?, afternoon_plan),
                evening_plan = COALESCE(?, evening_plan),
                notes = COALESCE(?, notes)
            WHERE id = ? AND trip_id = ?
        ");

        $ok = $stmt->execute([
            $data['day_number'] ?? null,
            $data['date'] ?? null,
            $data['morning_plan'] ?? null,
            $data['afternoon_plan'] ?? null,
            $data['evening_plan'] ?? null,
            $data['notes'] ?? null,
            $itineraryId,
            $tripId
        ]);

        if ($ok) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Itinerary updated successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update itinerary']);
        }
    }

    // DELETE remove itinerary day
    public function removeItinerary($tripId, $itineraryId) {
        $stmt = $this->db->prepare("DELETE FROM itinerary WHERE id = ? AND trip_id = ?");
        if ($stmt->execute([$itineraryId, $tripId])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Itinerary day removed successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to remove itinerary day']);
        }
    }

    // GET trip activities
    public function getActivities($tripId) {
        $stmt = $this->db->prepare("
            SELECT id, trip_id, day_number, time_slot, activity_name, start_time, end_time, location, cost, notes, display_order, created_at
            FROM itinerary_activities
            WHERE trip_id = ?
            ORDER BY day_number ASC, time_slot ASC, display_order ASC
        ");
        $stmt->execute([$tripId]);
        $activities = $stmt->fetchAll(PDO::FETCH_ASSOC);

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $activities]);
    }

    // POST add activity
    public function addActivity($tripId) {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['day_number']) || empty($data['time_slot']) || empty($data['activity_name'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Day number, time slot, and activity name are required']);
            return;
        }

        $stmt = $this->db->prepare("
            INSERT INTO itinerary_activities (trip_id, day_number, time_slot, activity_name, start_time, end_time, location, cost, notes, display_order)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");

        if ($stmt->execute([
            $tripId,
            $data['day_number'],
            $data['time_slot'],
            $data['activity_name'],
            $data['start_time'] ?? null,
            $data['end_time'] ?? null,
            $data['location'] ?? '',
            $data['cost'] ?? 0,
            $data['notes'] ?? '',
            $data['display_order'] ?? 0
        ])) {
            http_response_code(201);
            echo json_encode(['success' => true, 'message' => 'Activity added successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to add activity']);
        }
    }

    // PUT update activity
    public function updateActivity($tripId, $activityId) {
        $data = json_decode(file_get_contents('php://input'), true);

        // Fetch existing activity to merge data
        $stmt = $this->db->prepare("SELECT * FROM itinerary_activities WHERE id = ? AND trip_id = ?");
        $stmt->execute([$activityId, $tripId]);
        $existing = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$existing) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Activity not found']);
            return;
        }

        // Merge existing data with new data
        $merged = array_merge($existing, $data);

        if (empty($merged['day_number']) || empty($merged['time_slot']) || empty($merged['activity_name'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Day number, time slot, and activity name are required']);
            return;
        }

        $stmt = $this->db->prepare("
            UPDATE itinerary_activities 
            SET day_number = ?, time_slot = ?, activity_name = ?, start_time = ?, end_time = ?, location = ?, cost = ?, notes = ?, display_order = ?
            WHERE id = ? AND trip_id = ?
        ");

        if ($stmt->execute([
            $merged['day_number'],
            $merged['time_slot'],
            $merged['activity_name'],
            $merged['start_time'] ?? null,
            $merged['end_time'] ?? null,
            $merged['location'] ?? '',
            $merged['cost'] ?? 0,
            $merged['notes'] ?? '',
            $merged['display_order'] ?? 0,
            $activityId,
            $tripId
        ])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Activity updated successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update activity']);
        }
    }

    // DELETE remove activity
    public function removeActivity($tripId, $activityId) {
        $stmt = $this->db->prepare("DELETE FROM itinerary_activities WHERE id = ? AND trip_id = ?");
        if ($stmt->execute([$activityId, $tripId])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Activity removed successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to remove activity']);
        }
    }

    // POST - User joins a trip using trip code
    public function joinTrip($authenticatedUserId = null) {
        $data = json_decode(file_get_contents('php://input'), true);
        
        // Use authenticated user ID if provided, otherwise fall back to request data (legacy/insecure)
        $userId = $authenticatedUserId ?? ($data['user_id'] ?? null);

        // Validate required fields
        if (empty($data['trip_code']) || empty($userId)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Trip code and user ID are required']);
            return;
        }
        
        // If authenticated, ensure we are not using someone else's ID (though $authenticatedUserId overrides it above)
        if ($authenticatedUserId && isset($data['user_id']) && $data['user_id'] != $authenticatedUserId) {
             // Optional: warn or fail if they don't match, but we are using the trusted one anyway.
        }

        try {
            // Check if trip exists with this code
            $tripStmt = $this->db->prepare("SELECT id, trip_name, status, group_size, max_participants FROM trips WHERE trip_code = ?");
            $tripStmt->execute([strtoupper($data['trip_code'])]);
            $trip = $tripStmt->fetch(PDO::FETCH_ASSOC);

            if (!$trip) {
                http_response_code(404);
                echo json_encode(['success' => false, 'error' => 'Invalid trip code']);
                return;
            }

            // Check if trip is not cancelled, completed or ongoing
            if (in_array($trip['status'], ['cancelled', 'completed', 'ongoing'])) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'Cannot join this trip as it is ' . $trip['status']]);
                return;
            }

            // Check if trip is full
            if ($trip['max_participants'] > 0 && $trip['group_size'] >= $trip['max_participants']) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'This trip is full']);
                return;
            }

            // Prevent admin accounts from joining trips as participants
            $userStmt = $this->db->prepare("SELECT id, role FROM users WHERE id = ?");
            $userStmt->execute([$userId]);
            $user = $userStmt->fetch(PDO::FETCH_ASSOC);

            if (!$user) {
                http_response_code(404);
                echo json_encode(['success' => false, 'error' => 'User not found']);
                return;
            }

            if (strtolower($user['role'] ?? '') === 'admin') {
                http_response_code(403);
                echo json_encode(['success' => false, 'error' => 'Admin accounts cannot join trips as members']);
                return;
            }

            // Check if user already joined this trip
            $checkStmt = $this->db->prepare("
                SELECT id FROM trip_participants 
                WHERE trip_id = ? AND user_id = ?
            ");
            $checkStmt->execute([$trip['id'], $data['user_id']]);
            
            if ($checkStmt->fetch()) {
                http_response_code(409);
                echo json_encode(['success' => false, 'error' => 'You have already joined this trip']);
                return;
            }

            // Add user to trip as member
            $mobile = $data['mobile_number'] ?? null;
            $emergency = $data['emergency_contact'] ?? null;

            if ($emergency) {
                // Check if emergency contact is same as user's phone
                $userPhoneStmt = $this->db->prepare("SELECT phone FROM users WHERE id = ?");
                $userPhoneStmt->execute([$userId]);
                $userPhone = $userPhoneStmt->fetchColumn();

                if ($userPhone && trim($emergency) === trim($userPhone)) {
                    http_response_code(400);
                    echo json_encode(['success' => false, 'error' => 'Emergency contact cannot be the same as your own number']);
                    return;
                }

                // Check if emergency contact matches any other trip member's phone
                $memberPhoneStmt = $this->db->prepare("
                    SELECT u.phone 
                    FROM trip_participants tp
                    JOIN users u ON tp.user_id = u.id
                    WHERE tp.trip_id = ? AND tp.user_id != ?
                ");
                $memberPhoneStmt->execute([$trip['id'], $userId]);
                $memberPhones = $memberPhoneStmt->fetchAll(PDO::FETCH_COLUMN);

                if (in_array(trim($emergency), $memberPhones)) {
                    http_response_code(400);
                    echo json_encode(['success' => false, 'error' => 'Emergency contact cannot be another trip member']);
                    return;
                }
            }

            $insertStmt = $this->db->prepare("
                INSERT INTO trip_participants (trip_id, user_id, role_in_trip, mobile_number, emergency_contact)
                VALUES (?, ?, 'member', ?, ?)
            ");
            
            if ($insertStmt->execute([$trip['id'], $data['user_id'], $mobile, $emergency])) {
                // Update group size
                $updateTripStmt = $this->db->prepare("UPDATE trips SET group_size = group_size + 1 WHERE id = ?");
                $updateTripStmt->execute([$trip['id']]);

                // Create member payment record
                $paymentStmt = $this->db->prepare("
                    INSERT INTO member_payments (trip_id, user_id, amount_to_pay, amount_paid, payment_status)
                    VALUES (?, ?, 0, 0, 'pending')
                ");
                $paymentStmt->execute([$trip['id'], $data['user_id']]);

                // Recalculate payments for all members
                $totalCostStmt = $this->db->prepare("SELECT total_package_cost FROM payments WHERE trip_id = ?");
                $totalCostStmt->execute([$trip['id']]);
                $payment = $totalCostStmt->fetch(PDO::FETCH_ASSOC);
                
                if ($payment && $payment['total_package_cost'] > 0) {
                    $this->recalculateMemberPayments($trip['id'], $payment['total_package_cost']);
                }

                // Send welcome email
                try {
                    // Get full user details for email
                    $userFullStmt = $this->db->prepare("SELECT * FROM users WHERE id = ?");
                    $userFullStmt->execute([$data['user_id']]);
                    $userFull = $userFullStmt->fetch(PDO::FETCH_ASSOC);

                    // Get full trip details for email
                    $tripFullStmt = $this->db->prepare("SELECT * FROM trips WHERE id = ?");
                    $tripFullStmt->execute([$trip['id']]);
                    $tripFull = $tripFullStmt->fetch(PDO::FETCH_ASSOC);

                    if ($userFull && $tripFull) {
                        require_once __DIR__ . '/EmailService.php';
                        $emailService = new EmailService($this->db);
                        $emailService->sendTripWelcomeEmail($userFull, $tripFull);
                    }
                } catch (Exception $e) {
                    // Log error but don't fail the request
                    error_log("Failed to send welcome email: " . $e->getMessage());
                }

                http_response_code(200);
                echo json_encode([
                    'success' => true,
                    'message' => 'Successfully joined ' . $trip['trip_name'],
                    'data' => ['trip_id' => $trip['id'], 'trip_name' => $trip['trip_name']]
                ]);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'error' => 'Failed to join trip']);
            }
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Error: ' . $e->getMessage()]);
        }
    }

    // GET financial summary
    public function getFinancialSummary($tripId) {
        // Get trip details (group size)
        $tripStmt = $this->db->prepare("SELECT group_size FROM trips WHERE id = ?");
        $tripStmt->execute([$tripId]);
        $trip = $tripStmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$trip) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Trip not found']);
            return;
        }

        // Get payment details (revenue)
        $paymentStmt = $this->db->prepare("SELECT total_package_cost, amount_received, balance_amount FROM payments WHERE trip_id = ?");
        $paymentStmt->execute([$tripId]);
        $payment = $paymentStmt->fetch(PDO::FETCH_ASSOC);

        // Get expenses
        $expenseStmt = $this->db->prepare("SELECT * FROM expenses WHERE trip_id = ?");
        $expenseStmt->execute([$tripId]);
        $expenses = $expenseStmt->fetch(PDO::FETCH_ASSOC);

        // Get transport details
        $transportStmt = $this->db->prepare("
            SELECT t.start_km, t.end_km, t.fuel_litres, t.fuel_price_per_litre, t.rent_cost,
                   v.vehicle_number, v.vehicle_type, v.seating_capacity, v.fuel_type,
                   d.name as driver_name, d.phone as driver_phone, d.license_number,
                   vo.name as vehicle_owner_name, vo.owner_type,
                   ad.name as acting_driver_name, ad.phone as acting_driver_phone
            FROM transport t
            LEFT JOIN vehicles v ON t.vehicle_id = v.id
            LEFT JOIN drivers d ON t.driver_id = d.id
            LEFT JOIN vehicle_owners vo ON v.owner_id = vo.id
            LEFT JOIN acting_drivers ad ON t.acting_driver_id = ad.id
            WHERE t.trip_id = ?
        ");
        $transportStmt->execute([$tripId]);
        $transport = $transportStmt->fetch(PDO::FETCH_ASSOC);

        // Get detailed breakdowns
        $placesStmt = $this->db->prepare("SELECT * FROM itinerary_places WHERE trip_id = ? ORDER BY day_number ASC");
        $placesStmt->execute([$tripId]);
        $places = $placesStmt->fetchAll(PDO::FETCH_ASSOC);

        $accStmt = $this->db->prepare("SELECT * FROM accommodation WHERE trip_id = ?");
        $accStmt->execute([$tripId]);
        $accommodation = $accStmt->fetchAll(PDO::FETCH_ASSOC);

        $actStmt = $this->db->prepare("SELECT * FROM itinerary_activities WHERE trip_id = ? ORDER BY day_number ASC");
        $actStmt->execute([$tripId]);
        $activities = $actStmt->fetchAll(PDO::FETCH_ASSOC);

        $foodStmt = $this->db->prepare("SELECT * FROM food_plans WHERE trip_id = ? ORDER BY day_number ASC");
        $foodStmt->execute([$tripId]);
        $foodPlans = $foodStmt->fetchAll(PDO::FETCH_ASSOC);

        $totalRevenue = floatval($payment['total_package_cost'] ?? 0);
        
        // Calculate total expenses
        $totalExpenses = 0;
        $breakdown = [];
        
        $fields = [
            'hotel_cost', 'fuel_cost', 'driver_allowance', 'food_cost', 
            'entry_ticket_cost', 'misc_cost', 'toll_fee', 'permit_charges', 
            'interstate_tax', 'acting_driver_allowance', 'parking_charges', 
            'police_checkpost_fee'
        ];
        
        if ($expenses) {
            foreach ($fields as $field) {
                $val = floatval($expenses[$field] ?? 0);
                $breakdown[$field] = $val;
                $totalExpenses += $val;
            }
        } else {
            foreach ($fields as $field) {
                $breakdown[$field] = 0;
            }
        }

        // Add transport rent cost to total expenses if not already included (it's not in the fields list above)
        // Wait, rent_cost is usually part of the transport calculation, but is it in the expenses table?
        // Looking at ExpenseController, there is no 'rent_cost' column in expenses table update.
        // So it must be added from transport table.
        $rentCost = floatval($transport['rent_cost'] ?? 0);
        $totalExpenses += $rentCost;

        $profit = $totalRevenue - $totalExpenses;
        
        // Calculate derived metrics
        $profitMargin = 0;
        if ($totalRevenue > 0) {
            $profitMargin = round(($profit / $totalRevenue) * 100, 2);
        }

        $participantCount = intval($trip['group_size'] ?? 0);
        $costPerPerson = 0;
        $expensePerPerson = 0;

        if ($participantCount > 0) {
            $costPerPerson = round($totalRevenue / $participantCount, 2);
            $expensePerPerson = round($totalExpenses / $participantCount, 2);
        }

        // Calculate transport metrics
        $transportMetrics = [];
        if ($transport) {
            $transportMetrics = $transport;
            $startKm = floatval($transport['start_km'] ?? 0);
            $endKm = floatval($transport['end_km'] ?? 0);
            $fuelLitres = floatval($transport['fuel_litres'] ?? 0);
            $fuelPrice = floatval($transport['fuel_price_per_litre'] ?? 0);
            
            if ($endKm > $startKm) {
                $transportMetrics['total_km'] = $endKm - $startKm;
                if ($fuelLitres > 0) {
                    $transportMetrics['mileage'] = round($transportMetrics['total_km'] / $fuelLitres, 2);
                }
            }
            
            if ($fuelLitres > 0 && $fuelPrice > 0) {
                $transportMetrics['calculated_fuel_cost'] = $fuelLitres * $fuelPrice;
            }
        }

        $data = array_merge($breakdown, $transportMetrics, [
            'total_package_cost' => $totalRevenue,
            'amount_received' => floatval($payment['amount_received'] ?? 0),
            'balance_amount' => floatval($payment['balance_amount'] ?? 0),
            'total_expense' => $totalExpenses,
            'profit' => $profit,
            'profit_margin' => $profitMargin,
            'participant_count' => $participantCount,
            'cost_per_person' => $costPerPerson,
            'expense_per_person' => $expensePerPerson,
            'rent_cost' => $rentCost,
            'places' => $places,
            'accommodation_details' => $accommodation,
            'activities_details' => $activities,
            'food_plan_details' => $foodPlans
        ]);

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $data]);
    }

    // GET check availability for admin trip planning
    public function checkAvailability($date) {
        // 1. Get trips overlapping with this date
        // A trip overlaps if start_date <= date AND end_date >= date
        // And status is not cancelled
        $stmt = $this->db->prepare("
            SELECT t.id, t.trip_name, t.start_date, t.end_date, t.status, p.package_name
            FROM trips t
            LEFT JOIN packages p ON t.package_id = p.id
            WHERE ? BETWEEN t.start_date AND t.end_date
            AND t.status != 'cancelled'
        ");
        $stmt->execute([$date]);
        $activeTrips = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // 2. Get resources assigned to these trips
        $assignedDriverIds = [];
        $assignedActingDriverIds = [];
        $assignedVehicleIds = [];

        if (!empty($activeTrips)) {
            $tripIds = array_column($activeTrips, 'id');
            $placeholders = str_repeat('?,', count($tripIds) - 1) . '?';
            
            $transportStmt = $this->db->prepare("
                SELECT driver_id, acting_driver_id, vehicle_id 
                FROM transport 
                WHERE trip_id IN ($placeholders)
            ");
            $transportStmt->execute($tripIds);
            $assignments = $transportStmt->fetchAll(PDO::FETCH_ASSOC);

            foreach ($assignments as $row) {
                if ($row['driver_id']) $assignedDriverIds[] = $row['driver_id'];
                if ($row['acting_driver_id']) $assignedActingDriverIds[] = $row['acting_driver_id'];
                if ($row['vehicle_id']) $assignedVehicleIds[] = $row['vehicle_id'];
            }
        }

        // 3. Get all active resources and mark availability
        // Drivers
        $driversStmt = $this->db->query("SELECT id, name, phone, license_number FROM drivers");
        $allDrivers = $driversStmt->fetchAll(PDO::FETCH_ASSOC);
        $drivers = array_map(function($d) use ($assignedDriverIds) {
            $d['is_available'] = !in_array($d['id'], $assignedDriverIds);
            return $d;
        }, $allDrivers);

        // Acting Drivers
        $actingDriversStmt = $this->db->query("SELECT id, name, phone FROM acting_drivers");
        $allActingDrivers = $actingDriversStmt->fetchAll(PDO::FETCH_ASSOC);
        $actingDrivers = array_map(function($ad) use ($assignedActingDriverIds) {
            $ad['is_available'] = !in_array($ad['id'], $assignedActingDriverIds);
            return $ad;
        }, $allActingDrivers);

        // Vehicles
        $vehiclesStmt = $this->db->query("
            SELECT v.id, v.vehicle_number, v.vehicle_type, v.seating_capacity, v.fuel_type, vo.name as owner_name 
            FROM vehicles v
            LEFT JOIN vehicle_owners vo ON v.owner_id = vo.id
        ");
        $allVehicles = $vehiclesStmt->fetchAll(PDO::FETCH_ASSOC);
        $vehicles = array_map(function($v) use ($assignedVehicleIds) {
            $v['is_available'] = !in_array($v['id'], $assignedVehicleIds);
            return $v;
        }, $allVehicles);

        http_response_code(200);
        echo json_encode([
            'success' => true,
            'data' => [
                'date' => $date,
                'active_trips' => $activeTrips,
                'drivers' => $drivers,
                'acting_drivers' => $actingDrivers,
                'vehicles' => $vehicles
            ]
        ]);
    }
}