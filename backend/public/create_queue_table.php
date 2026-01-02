<?php
require_once __DIR__ . '/../src/Database.php';
$db = Database::getConnection();
$sql = "CREATE TABLE IF NOT EXISTS email_queue (
    id INT AUTO_INCREMENT PRIMARY KEY,
    trip_id INT NOT NULL,
    status_type VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP NULL,
    status ENUM('pending', 'sent', 'failed') DEFAULT 'pending',
    attempts INT DEFAULT 0,
    error_message TEXT
)";
$db->exec($sql);
echo "Table email_queue created successfully.";
