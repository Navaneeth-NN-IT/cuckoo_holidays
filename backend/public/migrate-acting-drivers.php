<?php
/**
 * Migration script to add acting drivers support
 * Run this file directly in browser: http://localhost/backend/public/migrate-acting-drivers.php
 */

require_once __DIR__ . '/../src/Database.php';

header('Content-Type: text/html; charset=utf-8');

echo "<!DOCTYPE html><html><head><title>Acting Drivers Migration</title>";
echo "<style>body{font-family:monospace;padding:20px;background:#1a1a1a;color:#0f0;}";
echo ".success{color:#0f0;}.error{color:#f00;}.info{color:#0af;}</style></head><body>";
echo "<h1>Acting Drivers Migration</h1>";

try {
    $db = Database::getConnection();
    echo "<p class='info'>✓ Database connected successfully</p>";
    
    // Check if acting_drivers table already exists
    $checkTable = $db->query("SHOW TABLES LIKE 'acting_drivers'");
    if ($checkTable->rowCount() > 0) {
        echo "<p class='info'>ℹ Acting drivers table already exists</p>";
    } else {
        // Create acting_drivers table
        echo "<p class='info'>Creating acting_drivers table...</p>";
        $db->exec("
            CREATE TABLE acting_drivers (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                phone VARCHAR(20) NOT NULL,
                license_number VARCHAR(50),
                license_expiry DATE,
                address TEXT,
                emergency_contact VARCHAR(20),
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_acting_drivers_name (name),
                INDEX idx_acting_drivers_phone (phone)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        ");
        echo "<p class='success'>✓ Acting drivers table created successfully</p>";
    }
    
    // Check if acting_driver_id column exists in transport table
    $checkColumn = $db->query("SHOW COLUMNS FROM transport LIKE 'acting_driver_id'");
    if ($checkColumn->rowCount() > 0) {
        echo "<p class='info'>ℹ acting_driver_id column already exists in transport table</p>";
    } else {
        // Add acting_driver_id column to transport table
        echo "<p class='info'>Adding acting_driver_id column to transport table...</p>";
        $db->exec("
            ALTER TABLE transport 
            ADD COLUMN acting_driver_id INT NULL AFTER driver_id
        ");
        echo "<p class='success'>✓ acting_driver_id column added successfully</p>";
        
        // Add foreign key constraint
        echo "<p class='info'>Adding foreign key constraint...</p>";
        $db->exec("
            ALTER TABLE transport 
            ADD CONSTRAINT fk_transport_acting_driver 
                FOREIGN KEY (acting_driver_id) 
                REFERENCES acting_drivers(id) 
                ON DELETE SET NULL
        ");
        echo "<p class='success'>✓ Foreign key constraint added successfully</p>";
        
        // Create index for better performance
        echo "<p class='info'>Creating index on acting_driver_id...</p>";
        $db->exec("
            CREATE INDEX idx_transport_acting_driver ON transport(acting_driver_id)
        ");
        echo "<p class='success'>✓ Index created successfully</p>";
    }
    
    echo "<hr><p class='success'><strong>✓ Migration completed successfully!</strong></p>";
    echo "<p class='info'>You can now:</p>";
    echo "<ul>";
    echo "<li>Access Acting Drivers management at: <a href='/admin/acting-drivers' style='color:#0af;'>/admin/acting-drivers</a></li>";
    echo "<li>Assign acting drivers to trips in the Transport tab</li>";
    echo "</ul>";
    
} catch (PDOException $e) {
    echo "<p class='error'>✗ Migration failed: " . htmlspecialchars($e->getMessage()) . "</p>";
    echo "<p class='info'>Error details:</p>";
    echo "<pre>" . htmlspecialchars($e->getTraceAsString()) . "</pre>";
}

echo "</body></html>";
