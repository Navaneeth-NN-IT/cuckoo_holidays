<?php
require_once __DIR__ . '/../src/Database.php';

try {
    $db = Database::getConnection();
    
    $sql = file_get_contents(__DIR__ . '/../../db/migrations/create_trip_media.sql');
    
    if ($sql) {
        $db->exec($sql);
        echo "Successfully created trip_media table.";
    } else {
        echo "Error reading migration file.";
    }
    
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
