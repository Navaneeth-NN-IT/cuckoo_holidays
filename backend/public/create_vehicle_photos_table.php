<?php
require_once __DIR__ . '/../src/Database.php';

try {
    $db = Database::getConnection();
    
    // Create vehicle_photos table
    $sql = "CREATE TABLE IF NOT EXISTS vehicle_photos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        vehicle_id INT NOT NULL,
        photo_url VARCHAR(255) NOT NULL,
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
    )";
    
    $db->exec($sql);
    echo json_encode(['success' => true, 'message' => 'vehicle_photos table created successfully']);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>