<?php

class FoodPlanController {
    private $db;

    public function __construct($db = null) {
        $this->db = $db ?? Database::getConnection();
    }

    // GET all food plans for a trip
    public function getFoodPlans($tripId) {
        try {
            $stmt = $this->db->prepare(""
                . "SELECT * FROM food_plans "
                . "WHERE trip_id = ? "
                . "ORDER BY day_number, "
                . "CASE meal_type "
                . "    WHEN 'breakfast' THEN 1 "
                . "    WHEN 'lunch' THEN 2 "
                . "    WHEN 'snacks' THEN 3 "
                . "    WHEN 'dinner' THEN 4 "
                . "    ELSE 5 "
                . "END"
            );
            $stmt->execute([$tripId]);
            $plans = $stmt->fetchAll(PDO::FETCH_ASSOC);

            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $plans]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }

    // GET food preference counts for a trip (grouped by day and meal)
    public function getFoodPreferences($tripId) {
        try {
            $stmt = $this->db->prepare(""
                . "SELECT "
                . "    fp.id as food_plan_id,"
                . "    fp.day_number,"
                . "    fp.meal_type,"
                . "    fp.meal_description,"
                . "    fp.location,"
                . "    fp.time,"
                . "    fp.expense_amount,"
                . "    SUM(CASE WHEN fpref.preference = 'veg' THEN 1 ELSE 0 END) as veg_count,"
                . "    SUM(CASE WHEN fpref.preference = 'non-veg' THEN 1 ELSE 0 END) as nonveg_count"
                . " FROM food_plans fp"
                . " LEFT JOIN food_preferences fpref ON fp.id = fpref.food_plan_id"
                . " WHERE fp.trip_id = ?"
                . " GROUP BY fp.id"
                . " ORDER BY fp.day_number, "
                . " CASE fp.meal_type "
                . "     WHEN 'breakfast' THEN 1 "
                . "     WHEN 'lunch' THEN 2 "
                . "     WHEN 'snacks' THEN 3 "
                . "     WHEN 'dinner' THEN 4 "
                . "     ELSE 5 "
                . " END"
            );
            $stmt->execute([$tripId]);
            $results = $stmt->fetchAll(PDO::FETCH_ASSOC);

            $data = [];
            foreach ($results as $row) {
                if (!isset($data[$row['day_number']])) {
                    $data[$row['day_number']] = [];
                }
                $data[$row['day_number']][] = [
                    'food_plan_id' => (int)$row['food_plan_id'],
                    'meal_type' => $row['meal_type'],
                    'meal_description' => $row['meal_description'] ?? null,
                    'location' => $row['location'] ?? null,
                    'time' => $row['time'] ?? null,
                    'expense_amount' => (float)$row['expense_amount'],
                    'veg_count' => (int)$row['veg_count'],
                    'nonveg_count' => (int)$row['nonveg_count']
                ];
            }

            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $data]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }

    // GET participant food preferences
    public function getParticipantPreferences($tripId, $userId) {
        try {
            $stmt = $this->db->prepare(""
                . "SELECT fpref.*, fp.day_number, fp.meal_type"
                . " FROM food_preferences fpref"
                . " JOIN food_plans fp ON fpref.food_plan_id = fp.id"
                . " WHERE fp.trip_id = ? AND fpref.user_id = ?"
                . " ORDER BY fp.day_number"
            );
            $stmt->execute([$tripId, $userId]);
            $preferences = $stmt->fetchAll(PDO::FETCH_ASSOC);

            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $preferences]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }

    // POST/PUT update participant preference for a specific food plan
    public function updateParticipantPreferences($tripId, $userId) {
        try {
            $data = json_decode(file_get_contents('php://input'), true);
            
            if ($data['preference'] === 'none') {
                // Delete preference if set to none
                $stmt = $this->db->prepare(""
                    . "DELETE FROM food_preferences "
                    . " WHERE food_plan_id = ? AND user_id = ?"
                );
                $success = $stmt->execute([$data['food_plan_id'], $userId]);
            } else {
                // Insert or update preference
                $stmt = $this->db->prepare(""
                    . "INSERT INTO food_preferences "
                    . " (food_plan_id, user_id, preference)"
                    . " VALUES (?, ?, ?)"
                    . " ON DUPLICATE KEY UPDATE preference = VALUES(preference)"
                );
                $success = $stmt->execute([
                    $data['food_plan_id'],
                    $userId,
                    $data['preference']
                ]);
            }

            if ($success) {
                http_response_code(200);
                echo json_encode(['success' => true, 'message' => 'Preference updated successfully']);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'error' => 'Failed to update preference']);
            }
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }

    // POST create new food plan
    public function createFoodPlan($tripId) {
        try {
            $data = json_decode(file_get_contents('php://input'), true);

            // Treat missing/empty expense as 0 so admin can add later
            $expense = (isset($data['expense_amount']) && $data['expense_amount'] !== '')
                ? (float)$data['expense_amount']
                : 0.0;

            $stmt = $this->db->prepare(""
                . "INSERT INTO food_plans "
                . " (trip_id, day_number, meal_type, meal_description, expense_amount, location, time, notes)"
                . " VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
            );

            $success = $stmt->execute([
                $tripId,
                $data['day_number'],
                $data['meal_type'],
                $data['meal_description'] ?? null,
                $expense,
                $data['location'] ?? null,
                $data['time'] ?? null,
                $data['notes'] ?? null
            ]);

            if ($success) {
                http_response_code(201);
                echo json_encode([
                    'success' => true, 
                    'message' => 'Food plan created successfully',
                    'id' => $this->db->lastInsertId()
                ]);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'error' => 'Failed to create food plan']);
            }
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }

    // PUT update food plan (supports partial updates)
    public function updateFoodPlan($tripId, $planId) {
        try {
            $data = json_decode(file_get_contents('php://input'), true);

            // Fetch existing plan to support partial updates
            $currentStmt = $this->db->prepare("SELECT * FROM food_plans WHERE id = ? AND trip_id = ?");
            $currentStmt->execute([$planId, $tripId]);
            $current = $currentStmt->fetch(PDO::FETCH_ASSOC);
            if (!$current) {
                http_response_code(404);
                echo json_encode(['success' => false, 'error' => 'Food plan not found']);
                return;
            }

            // Merge incoming values with existing ones
            $mergedDay = isset($data['day_number']) ? (int)$data['day_number'] : (int)$current['day_number'];
            $mergedMealType = isset($data['meal_type']) ? $data['meal_type'] : $current['meal_type'];
            $mergedMealDesc = array_key_exists('meal_description', $data) ? ($data['meal_description'] ?? null) : ($current['meal_description'] ?? null);
            $mergedExpense = (isset($data['expense_amount']) && $data['expense_amount'] !== '' && $data['expense_amount'] !== null)
                ? (float)$data['expense_amount']
                : (float)$current['expense_amount'];
            $mergedLocation = array_key_exists('location', $data) ? ($data['location'] ?? null) : ($current['location'] ?? null);
            $mergedTime = array_key_exists('time', $data) ? ($data['time'] ?? null) : ($current['time'] ?? null);
            $mergedNotes = array_key_exists('notes', $data) ? ($data['notes'] ?? null) : ($current['notes'] ?? null);

            $stmt = $this->db->prepare(""
                . "UPDATE food_plans "
                . " SET day_number = ?,"
                . "     meal_type = ?,"
                . "     meal_description = ?,"
                . "     expense_amount = ?,"
                . "     location = ?,"
                . "     time = ?,"
                . "     notes = ?"
                . " WHERE id = ? AND trip_id = ?"
            );

            $success = $stmt->execute([
                $mergedDay,
                $mergedMealType,
                $mergedMealDesc,
                $mergedExpense,
                $mergedLocation,
                $mergedTime,
                $mergedNotes,
                $planId,
                $tripId
            ]);

            if ($success) {
                http_response_code(200);
                echo json_encode(['success' => true, 'message' => 'Food plan updated successfully']);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'error' => 'Failed to update food plan']);
            }
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }

    // DELETE food plan
    public function deleteFoodPlan($tripId, $planId) {
        try {
            $stmt = $this->db->prepare("DELETE FROM food_plans WHERE id = ? AND trip_id = ?");
            $success = $stmt->execute([$planId, $tripId]);

            if ($success) {
                http_response_code(200);
                echo json_encode(['success' => true, 'message' => 'Food plan deleted successfully']);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'error' => 'Failed to delete food plan']);
            }
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }

    // GET user's food preferences for a trip
    public function getUserFoodPreferences($tripId, $userId) {
        try {
            $stmt = $this->db->prepare("
                SELECT 
                    fpref.id,
                    fp.day_number,
                    fp.meal_type,
                    fp.meal_description,
                    fpref.preference
                FROM food_preferences fpref
                INNER JOIN food_plans fp ON fpref.food_plan_id = fp.id
                WHERE fp.trip_id = ? AND fpref.user_id = ?
                ORDER BY fp.day_number, 
                    CASE fp.meal_type 
                        WHEN 'breakfast' THEN 1 
                        WHEN 'lunch' THEN 2 
                        WHEN 'snacks' THEN 3 
                        WHEN 'dinner' THEN 4 
                        ELSE 5 
                    END
            ");
            $stmt->execute([$tripId, $userId]);
            $preferences = $stmt->fetchAll(PDO::FETCH_ASSOC);

            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $preferences]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }

    // SET or UPDATE user food preference
    public function setUserFoodPreference($tripId, $userId) {
        try {
            $data = json_decode(file_get_contents('php://input'), true);

            if (empty($data['food_plan_id']) || empty($data['preference'])) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'Food plan ID and preference are required']);
                return;
            }

            // Check if food plan belongs to trip
            $fpStmt = $this->db->prepare("
                SELECT id FROM food_plans 
                WHERE id = ? AND trip_id = ?
            ");
            $fpStmt->execute([$data['food_plan_id'], $tripId]);
            if (!$fpStmt->fetch()) {
                http_response_code(404);
                echo json_encode(['success' => false, 'error' => 'Food plan not found']);
                return;
            }

            // Check if preference already exists
            $checkStmt = $this->db->prepare("
                SELECT id FROM food_preferences 
                WHERE food_plan_id = ? AND user_id = ?
            ");
            $checkStmt->execute([$data['food_plan_id'], $userId]);
            $existing = $checkStmt->fetch(PDO::FETCH_ASSOC);

            if ($existing) {
                // Update existing preference
                $updateStmt = $this->db->prepare("
                    UPDATE food_preferences 
                    SET preference = ?
                    WHERE food_plan_id = ? AND user_id = ?
                ");
                $success = $updateStmt->execute([$data['preference'], $data['food_plan_id'], $userId]);
                $message = 'Food preference updated successfully';
            } else {
                // Create new preference
                $insertStmt = $this->db->prepare("
                    INSERT INTO food_preferences (food_plan_id, user_id, preference)
                    VALUES (?, ?, ?)
                ");
                $success = $insertStmt->execute([$data['food_plan_id'], $userId, $data['preference']]);
                $message = 'Food preference set successfully';
            }

            if ($success) {
                http_response_code(200);
                echo json_encode(['success' => true, 'message' => $message]);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'error' => 'Failed to set food preference']);
            }
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }

    private function isTripLeader($tripId, $userId) {
        $stmt = $this->db->prepare("SELECT role_in_trip FROM trip_participants WHERE trip_id = ? AND user_id = ?");
        $stmt->execute([$tripId, $userId]);
        $role = $stmt->fetchColumn();
        return $role === 'leader';
    }

    // GET leader's food summary for the trip
    public function getLeaderFoodSummary($tripId, $user = null) {
        // Check permissions
        if ($user && $user->role !== 'admin') {
            if (!$this->isTripLeader($tripId, $user->id)) {
                http_response_code(403);
                echo json_encode(['success' => false, 'error' => 'Forbidden: Only trip leaders can view this']);
                return;
            }
        }

        try {
            $stmt = $this->db->prepare("
                SELECT 
                    fp.day_number,
                    fp.meal_type,
                    fp.meal_description,
                    fp.location,
                    fp.time,
                    COUNT(DISTINCT fpref.user_id) as total_preferences,
                    SUM(CASE WHEN fpref.preference = 'veg' THEN 1 ELSE 0 END) as veg_count,
                    SUM(CASE WHEN fpref.preference = 'non-veg' THEN 1 ELSE 0 END) as nonveg_count
                FROM food_plans fp
                LEFT JOIN food_preferences fpref ON fp.id = fpref.food_plan_id
                WHERE fp.trip_id = ?
                GROUP BY fp.id, fp.day_number, fp.meal_type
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
            $summary = $stmt->fetchAll(PDO::FETCH_ASSOC);

            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $summary]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }

    // GET all food preferences for a trip (for leader view)
    public function getAllTripPreferences($tripId, $user = null) {
        // Check permissions
        if ($user && $user->role !== 'admin') {
            if (!$this->isTripLeader($tripId, $user->id)) {
                http_response_code(403);
                echo json_encode(['success' => false, 'error' => 'Forbidden: Only trip leaders can view this']);
                return;
            }
        }

        try {
            $stmt = $this->db->prepare(""
                . "SELECT fpref.* "
                . " FROM food_preferences fpref"
                . " JOIN food_plans fp ON fpref.food_plan_id = fp.id"
                . " WHERE fp.trip_id = ?"
            );
            $stmt->execute([$tripId]);
            $preferences = $stmt->fetchAll(PDO::FETCH_ASSOC);

            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $preferences]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }
}
