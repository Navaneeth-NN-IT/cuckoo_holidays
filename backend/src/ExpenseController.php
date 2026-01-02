<?php

class ExpenseController {
    private $db;

    public function __construct($db = null) {
        $this->db = $db ?? Database::getConnection();
    }

    // GET expenses for trip
    public function getExpenses($tripId) {
        $stmt = $this->db->prepare("SELECT * FROM expenses WHERE trip_id = ?");
        $stmt->execute([$tripId]);
        $expenses = $stmt->fetch(PDO::FETCH_ASSOC);

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $expenses]);
    }

    // POST/PUT update expenses
    public function updateExpenses($tripId) {
        $rawData = file_get_contents('php://input');
        $data = json_decode($rawData, true);
        
        // Check for JSON parsing errors
        if (json_last_error() !== JSON_ERROR_NONE) {
            http_response_code(400);
            echo json_encode([
                'success' => false, 
                'error' => 'Invalid JSON format'
            ]);
            return;
        }

        // Check if expenses record exists
        $checkStmt = $this->db->prepare("SELECT id FROM expenses WHERE trip_id = ?");
        $checkStmt->execute([$tripId]);
        $exists = $checkStmt->fetch();

        if ($exists) {
            $stmt = $this->db->prepare("
                UPDATE expenses 
                SET hotel_cost = COALESCE(?, hotel_cost),
                    fuel_cost = COALESCE(?, fuel_cost),
                    driver_allowance = COALESCE(?, driver_allowance),
                    food_cost = COALESCE(?, food_cost),
                    entry_ticket_cost = COALESCE(?, entry_ticket_cost),
                    misc_cost = COALESCE(?, misc_cost),
                    toll_fee = COALESCE(?, toll_fee),
                    permit_charges = COALESCE(?, permit_charges),
                    interstate_tax = COALESCE(?, interstate_tax),
                    acting_driver_allowance = COALESCE(?, acting_driver_allowance),
                    parking_charges = COALESCE(?, parking_charges),
                    police_checkpost_fee = COALESCE(?, police_checkpost_fee)
                WHERE trip_id = ?
            ");
            $success = $stmt->execute([
                $data['hotel_cost'] ?? null,
                $data['fuel_cost'] ?? null,
                $data['driver_allowance'] ?? null,
                $data['food_cost'] ?? null,
                $data['entry_ticket_cost'] ?? null,
                $data['misc_cost'] ?? null,
                $data['toll_fee'] ?? null,
                $data['permit_charges'] ?? null,
                $data['interstate_tax'] ?? null,
                $data['acting_driver_allowance'] ?? null,
                $data['parking_charges'] ?? null,
                $data['police_checkpost_fee'] ?? null,
                $tripId
            ]);
        } else {
            $stmt = $this->db->prepare("
                INSERT INTO expenses (trip_id, hotel_cost, fuel_cost, driver_allowance, food_cost, entry_ticket_cost, misc_cost, toll_fee, permit_charges, interstate_tax, acting_driver_allowance, parking_charges, police_checkpost_fee)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ");
            $success = $stmt->execute([
                $tripId,
                $data['hotel_cost'] ?? 0,
                $data['fuel_cost'] ?? 0,
                $data['driver_allowance'] ?? 0,
                $data['food_cost'] ?? 0,
                $data['entry_ticket_cost'] ?? 0,
                $data['misc_cost'] ?? 0,
                $data['toll_fee'] ?? 0,
                $data['permit_charges'] ?? 0,
                $data['interstate_tax'] ?? 0,
                $data['acting_driver_allowance'] ?? 0,
                $data['parking_charges'] ?? 0,
                $data['police_checkpost_fee'] ?? 0
            ]);
        }

        if ($success) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Expenses updated successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update expenses']);
        }
    }

    // GET member payments for trip
    public function getMemberPayments($tripId, $user = null) {
        // If user is provided and not admin, check if they are leader
        if ($user && $user->role !== 'admin') {
            $stmt = $this->db->prepare("SELECT role_in_trip FROM trip_participants WHERE trip_id = ? AND user_id = ?");
            $stmt->execute([$tripId, $user->id]);
            $participant = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if (!$participant || $participant['role_in_trip'] !== 'leader') {
                http_response_code(403);
                echo json_encode(['success' => false, 'error' => 'Forbidden']);
                return;
            }
        }

        $stmt = $this->db->prepare("
            SELECT mp.*, (mp.amount_to_pay - mp.amount_paid) as balance, u.name, u.phone, u.email
            FROM member_payments mp
            JOIN users u ON mp.user_id = u.id
            WHERE mp.trip_id = ?
            ORDER BY u.name
        ");
        $stmt->execute([$tripId]);
        $payments = $stmt->fetchAll(PDO::FETCH_ASSOC);

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $payments]);
    }

    // GET specific member payment
    public function getMemberPayment($tripId, $userId) {
        try {
            $stmt = $this->db->prepare("
                SELECT mp.*, (mp.amount_to_pay - mp.amount_paid) as balance, u.name, u.phone, u.email
                FROM member_payments mp
                JOIN users u ON mp.user_id = u.id
                WHERE mp.trip_id = ? AND mp.user_id = ?
            ");
            $stmt->execute([$tripId, $userId]);
            $payment = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$payment) {
                // Create default payment record if doesn't exist
                $createStmt = $this->db->prepare("
                    INSERT INTO member_payments (trip_id, user_id, amount_to_pay, amount_paid, payment_status)
                    VALUES (?, ?, 0, 0, 'pending')
                ");
                $createStmt->execute([$tripId, $userId]);
                
                // Fetch the newly created record
                $stmt->execute([$tripId, $userId]);
                $payment = $stmt->fetch(PDO::FETCH_ASSOC);
            }

            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $payment]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to get payment info']);
        }
    }

    // POST/PUT update member payment
    public function updateMemberPayment($tripId) {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['user_id'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'User ID is required']);
            return;
        }

        // Check if payment record exists
        $checkStmt = $this->db->prepare("SELECT * FROM member_payments WHERE trip_id = ? AND user_id = ?");
        $checkStmt->execute([$tripId, $data['user_id']]);
        $current = $checkStmt->fetch(PDO::FETCH_ASSOC);

        // Determine new values
        $amountToPay = isset($data['amount_to_pay']) ? floatval($data['amount_to_pay']) : ($current ? floatval($current['amount_to_pay']) : 0);
        $amountPaid = isset($data['amount_paid']) ? floatval($data['amount_paid']) : ($current ? floatval($current['amount_paid']) : 0);
        
        // Auto-calculate status
        $status = 'Pending';
        if ($amountPaid >= $amountToPay && $amountToPay > 0) {
            $status = 'Paid';
        } elseif ($amountPaid > 0) {
            $status = 'Partial';
        } elseif ($amountToPay == 0 && $amountPaid == 0) {
             // If nothing to pay and nothing paid, it's technically settled, but let's call it Pending until cost is assigned? 
             // Or Paid? User said "if balance is 0 show as paid".
             // Let's stick to Paid if balance is 0.
             $status = 'Paid';
        }

        // Refined logic based on user request: "if balance is 0 show as paid. else show as pending"
        // Balance = Amount To Pay - Amount Paid.
        $balance = $amountToPay - $amountPaid;
        if ($balance <= 0) {
            $status = 'Paid';
        } elseif ($amountPaid > 0) {
            $status = 'Partial';
        } else {
            $status = 'Pending';
        }

        if ($current) {
            $stmt = $this->db->prepare("
                UPDATE member_payments 
                SET amount_to_pay = ?,
                    amount_paid = ?,
                    payment_status = ?
                WHERE trip_id = ? AND user_id = ?
            ");
            $success = $stmt->execute([
                $amountToPay,
                $amountPaid,
                $status,
                $tripId,
                $data['user_id']
            ]);
        } else {
            $stmt = $this->db->prepare("
                INSERT INTO member_payments (trip_id, user_id, amount_to_pay, amount_paid, payment_status)
                VALUES (?, ?, ?, ?, ?)
            ");
            $success = $stmt->execute([
                $tripId,
                $data['user_id'],
                $amountToPay,
                $amountPaid,
                $status
            ]);
        }

        if ($success) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Member payment updated successfully', 'status' => $status]);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update member payment']);
        }
    }

    // GET trip financial summary
    public function getTripSummary($tripId) {
        // Get basic trip and payment info
        $tripStmt = $this->db->prepare("
            SELECT t.id, t.trip_name, t.trip_code, t.group_size, t.max_participants, t.status,
                   p.total_package_cost, p.amount_received, p.balance_amount,
                   (SELECT COUNT(*) FROM trip_participants WHERE trip_id = t.id) as participant_count
            FROM trips t
            LEFT JOIN payments p ON t.id = p.trip_id
            WHERE t.id = ?
        ");
        $tripStmt->execute([$tripId]);
        $summary = $tripStmt->fetch(PDO::FETCH_ASSOC);

        if (!$summary) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Trip not found']);
            return;
        }
        
        // Use actual participant count for group_size in calculations
        $summary['group_size'] = intval($summary['participant_count']) > 0 
            ? intval($summary['participant_count']) 
            : (intval($summary['max_participants']) > 0 ? intval($summary['max_participants']) : intval($summary['group_size']));

        // Get expenses
        $expenseStmt = $this->db->prepare("SELECT * FROM expenses WHERE trip_id = ?");
        $expenseStmt->execute([$tripId]);
        $expense = $expenseStmt->fetch(PDO::FETCH_ASSOC) ?: [];

        // Get transport info and fuel cost (primary source)
        $transportStmt = $this->db->prepare("
            SELECT tr.*, v.vehicle_number, v.vehicle_type, v.seating_capacity, v.fuel_type,
                   d.name as driver_name, d.phone as driver_phone, d.license_number,
                   ad.name as acting_driver_name, ad.phone as acting_driver_phone,
                   vo.name as vehicle_owner_name, vo.owner_type
            FROM transport tr
            LEFT JOIN vehicles v ON tr.vehicle_id = v.id
            LEFT JOIN drivers d ON tr.driver_id = d.id
            LEFT JOIN acting_drivers ad ON tr.acting_driver_id = ad.id
            LEFT JOIN vehicle_owners vo ON v.owner_id = vo.id
            WHERE tr.trip_id = ?
        ");
        $transportStmt->execute([$tripId]);
        $transport = $transportStmt->fetch(PDO::FETCH_ASSOC) ?: [];

        // Calculate fuel cost from transport (PRIMARY SOURCE)
        $calculatedFuelCost = (floatval($transport['fuel_litres'] ?? 0) * floatval($transport['fuel_price_per_litre'] ?? 0));
        
        // Use calculated fuel cost from transport, fallback to expenses table if 0
        $fuelCost = $calculatedFuelCost > 0 ? $calculatedFuelCost : floatval($expense['fuel_cost'] ?? 0);

        // Get entry ticket cost (from places if available, otherwise from expenses)
        $entryTicketStmt = $this->db->prepare("
            SELECT COALESCE(SUM(entry_ticket_cost), 0) as total
            FROM itinerary_places
            WHERE trip_id = ?
        ");
        $entryTicketStmt->execute([$tripId]);
        $entryTickets = $entryTicketStmt->fetch(PDO::FETCH_ASSOC);
        $entryTicketCost = floatval($entryTickets['total'] ?? 0) ?: floatval($expense['entry_ticket_cost'] ?? 0);

        // Get hotel cost (from accommodation if available, otherwise from expenses)
        $hotelStmt = $this->db->prepare("
            SELECT COALESCE(SUM(charge_amount), 0) as total
            FROM accommodation
            WHERE trip_id = ?
        ");
        $hotelStmt->execute([$tripId]);
        $hotels = $hotelStmt->fetch(PDO::FETCH_ASSOC);
        $hotelCost = floatval($hotels['total'] ?? 0) ?: floatval($expense['hotel_cost'] ?? 0);

        // Build summary
        $summary['participant_count'] = $this->getParticipantCount($tripId);
        
        // Expense breakdown
        $summary['hotel_cost'] = floatval($hotelCost);
        $summary['fuel_cost'] = floatval($fuelCost);
        $summary['calculated_fuel_cost'] = floatval($calculatedFuelCost);
        $summary['driver_allowance'] = floatval($expense['driver_allowance'] ?? 0);
        // Food cost now comes from food_plans (sum of expense_amount), fallback to expenses table if 0
        $foodPlanTotal = $this->getFoodPlanTotal($tripId);
        $summary['food_cost'] = $foodPlanTotal > 0 ? floatval($foodPlanTotal) : floatval($expense['food_cost'] ?? 0);
        $summary['entry_ticket_cost'] = floatval($entryTicketCost);
        $summary['misc_cost'] = floatval($expense['misc_cost'] ?? 0);
        $summary['toll_fee'] = floatval($expense['toll_fee'] ?? 0);
        $summary['permit_charges'] = floatval($expense['permit_charges'] ?? 0);
        $summary['interstate_tax'] = floatval($expense['interstate_tax'] ?? 0);
        $summary['acting_driver_allowance'] = floatval($expense['acting_driver_allowance'] ?? 0);
        $summary['parking_charges'] = floatval($expense['parking_charges'] ?? 0);
        $summary['police_checkpost_fee'] = floatval($expense['police_checkpost_fee'] ?? 0);

        // Calculate total expenses
        $totalExpense = 
            $summary['hotel_cost'] +
            $summary['fuel_cost'] +
            $summary['driver_allowance'] +
            $summary['food_cost'] +
            $summary['entry_ticket_cost'] +
            $summary['misc_cost'] +
            $summary['toll_fee'] +
            $summary['permit_charges'] +
            $summary['interstate_tax'] +
            $summary['acting_driver_allowance'] +
            $summary['parking_charges'] +
            $summary['police_checkpost_fee'] +
            floatval($transport['rent_cost'] ?? 0);

        $summary['rent_cost'] = floatval($transport['rent_cost'] ?? 0);
        $summary['total_expense'] = floatval($totalExpense);

        // Calculate profit
        $revenue = floatval($summary['total_package_cost'] ?? 0);
        $profit = $revenue - $totalExpense;
        $profitMargin = $revenue > 0 ? ($profit / $revenue) * 100 : 0;

        $summary['profit'] = floatval($profit);
        $summary['profit_margin'] = round($profitMargin, 2);
        $summary['cost_per_person'] = $summary['group_size'] > 0 ? round($revenue / $summary['group_size'], 2) : 0;
        $summary['expense_per_person'] = $summary['group_size'] > 0 ? round($totalExpense / $summary['group_size'], 2) : 0;

        // Add transport details
        $summary['total_km'] = intval($transport['total_km'] ?? 0);
        $summary['fuel_litres'] = floatval($transport['fuel_litres'] ?? 0);
        $summary['mileage'] = $summary['fuel_litres'] > 0 ? round($summary['total_km'] / $summary['fuel_litres'], 2) : 0;
        $summary['start_km'] = intval($transport['start_km'] ?? 0);
        $summary['end_km'] = intval($transport['end_km'] ?? 0);
        $summary['fuel_price_per_litre'] = floatval($transport['fuel_price_per_litre'] ?? 0);
        $summary['vehicle_number'] = $transport['vehicle_number'] ?? '';
        $summary['vehicle_type'] = $transport['vehicle_type'] ?? '';
        $summary['seating_capacity'] = $transport['seating_capacity'] ?? 0;
        $summary['fuel_type'] = $transport['fuel_type'] ?? '';
        $summary['driver_name'] = $transport['driver_name'] ?? '';
        $summary['driver_phone'] = $transport['driver_phone'] ?? '';
        $summary['license_number'] = $transport['license_number'] ?? '';
        $summary['acting_driver_name'] = $transport['acting_driver_name'] ?? '';
        $summary['acting_driver_phone'] = $transport['acting_driver_phone'] ?? '';
        $summary['vehicle_owner_name'] = $transport['vehicle_owner_name'] ?? '';
        $summary['owner_type'] = $transport['owner_type'] ?? '';

        // Add related details
        $summary['places'] = $this->getPlacesWithCosts($tripId);
        $summary['accommodation_details'] = $this->getAccommodationWithCosts($tripId);
        $summary['activities_details'] = $this->getActivitiesWithCosts($tripId);
        // Detailed food plan entries with expense and counts
        $summary['food_plan_details'] = $this->getFoodPlansWithCostsAndCounts($tripId);

        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $summary]);
    }

    private function getParticipantCount($tripId) {
        $stmt = $this->db->prepare("SELECT COUNT(*) as count FROM trip_participants WHERE trip_id = ?");
        $stmt->execute([$tripId]);
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        return intval($result['count'] ?? 0);
    }

    private function getPlacesWithCosts($tripId) {
        $stmt = $this->db->prepare("
            SELECT place_name, day_number, entry_ticket_required, COALESCE(entry_ticket_cost,0) as entry_ticket_cost, notes
            FROM itinerary_places 
            WHERE trip_id = ? 
            ORDER BY day_number, place_name
        ");
        $stmt->execute([$tripId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    private function getAccommodationWithCosts($tripId) {
        $stmt = $this->db->prepare("
            SELECT hotel_name, room_type, rooms_count, COALESCE(charge_amount,0) as charge_amount, check_in, check_out, notes
            FROM accommodation 
            WHERE trip_id = ?
        ");
        $stmt->execute([$tripId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    private function getActivitiesWithCosts($tripId) {
        $stmt = $this->db->prepare("
            SELECT 
                activity_name,
                location,
                day_number,
                time_slot,
                start_time,
                end_time,
                COALESCE(cost, 0) AS cost,
                notes
            FROM itinerary_activities
            WHERE trip_id = ?
            ORDER BY day_number ASC, time_slot ASC, display_order ASC
        ");
        $stmt->execute([$tripId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    private function getFoodPlanTotal($tripId) {
        $stmt = $this->db->prepare("SELECT COALESCE(SUM(expense_amount), 0) AS total FROM food_plans WHERE trip_id = ?");
        $stmt->execute([$tripId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return floatval($row['total'] ?? 0);
    }

    private function getFoodPlansWithCostsAndCounts($tripId) {
        $stmt = $this->db->prepare("
            SELECT 
                fp.id AS food_plan_id,
                fp.day_number,
                fp.meal_type,
                fp.meal_description,
                fp.location,
                fp.time,
                COALESCE(fp.expense_amount, 0) AS expense_amount,
                COALESCE(SUM(CASE WHEN pref.preference = 'veg' THEN 1 ELSE 0 END), 0) AS veg_count,
                COALESCE(SUM(CASE WHEN pref.preference = 'non-veg' THEN 1 ELSE 0 END), 0) AS nonveg_count
            FROM food_plans fp
            LEFT JOIN food_preferences pref ON pref.food_plan_id = fp.id
            WHERE fp.trip_id = ?
            GROUP BY fp.id, fp.day_number, fp.meal_type, fp.meal_description, fp.location, fp.time, fp.expense_amount
            ORDER BY fp.day_number,
                CASE fp.meal_type 
                    WHEN 'breakfast' THEN 1 
                    WHEN 'lunch' THEN 2 
                    WHEN 'snacks' THEN 3 
                    WHEN 'dinner' THEN 4 
                    ELSE 5 
                END
        ");
        $stmt->execute([$tripId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // Update trip payment details (total package cost, amount received)
    public function updateTripPayment($tripId) {
        $rawData = file_get_contents('php://input');
        $data = json_decode($rawData, true);
        
        if (json_last_error() !== JSON_ERROR_NONE) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Invalid JSON']);
            return;
        }

        // Check if payments record exists
        $checkStmt = $this->db->prepare("SELECT id FROM payments WHERE trip_id = ?");
        $checkStmt->execute([$tripId]);
        $exists = $checkStmt->fetch();

        if ($exists) {
            $stmt = $this->db->prepare("
                UPDATE payments 
                SET total_package_cost = COALESCE(?, total_package_cost),
                    amount_received = COALESCE(?, amount_received),
                    balance_amount = COALESCE(?, total_package_cost) - COALESCE(?, amount_received)
                WHERE trip_id = ?
            ");
            // Note: balance calculation in SQL might be tricky if we are updating only one field.
            // Better to fetch current values or require both.
            // Let's assume the frontend sends both or we fetch current values first.
            
            // Fetch current values to ensure balance is correct if partial update
            $currentStmt = $this->db->prepare("SELECT total_package_cost, amount_received FROM payments WHERE trip_id = ?");
            $currentStmt->execute([$tripId]);
            $current = $currentStmt->fetch(PDO::FETCH_ASSOC);
            
            $newTotal = isset($data['total_package_cost']) ? floatval($data['total_package_cost']) : floatval($current['total_package_cost']);
            $newReceived = isset($data['amount_received']) ? floatval($data['amount_received']) : floatval($current['amount_received']);
            $newBalance = $newTotal - $newReceived;
            
            $stmt = $this->db->prepare("
                UPDATE payments 
                SET total_package_cost = ?,
                    amount_received = ?,
                    balance_amount = ?
                WHERE trip_id = ?
            ");
            $success = $stmt->execute([$newTotal, $newReceived, $newBalance, $tripId]);
        } else {
            $newTotal = floatval($data['total_package_cost'] ?? 0);
            $newReceived = floatval($data['amount_received'] ?? 0);
            $newBalance = $newTotal - $newReceived;
            
            $stmt = $this->db->prepare("
                INSERT INTO payments (trip_id, total_package_cost, amount_received, balance_amount)
                VALUES (?, ?, ?, ?)
            ");
            $success = $stmt->execute([$tripId, $newTotal, $newReceived, $newBalance]);
        }

        if ($success) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Payment details updated successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update payment details']);
        }
    }
}