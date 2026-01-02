<?php
require_once __DIR__ . '/../src/Database.php';

try {
    $db = Database::getConnection();
    $sql = file_get_contents(__DIR__ . '/../../db/migrations/2025_12_24_create_vehicle_photos.sql');
    if ($sql) {
        $db->exec($sql);
        echo "Successfully created vehicle_photos table.";
    } else {
        echo "Error reading migration file.";
    }
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
