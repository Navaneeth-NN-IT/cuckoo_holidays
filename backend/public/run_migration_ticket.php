<?php
require_once __DIR__ . '/../src/Database.php';

$db = Database::getConnection();

$statements = [
    "ALTER TABLE itinerary_places ADD COLUMN ticket_included_in_package TINYINT(1) NOT NULL DEFAULT 0 AFTER entry_ticket_required",
    "UPDATE itinerary_places SET ticket_included_in_package = 1 WHERE entry_ticket_cost > 0"
];

foreach ($statements as $sql) {
    try {
        $db->exec($sql);
        echo "OK: " . substr($sql, 0, 60) . "...\n";
    } catch (PDOException $e) {
        if (strpos($e->getMessage(), 'Duplicate column') !== false) {
            echo "SKIP: Column already exists\n";
        } else {
            echo "Error: " . $e->getMessage() . "\n";
        }
    }
}

echo "\nMigration complete!\n";
