<?php
require_once __DIR__ . '/../src/Database.php';

try {
    $db = Database::getConnection();

    $sql = "ALTER TABLE packages ADD COLUMN description TEXT AFTER destination";
    $db->exec($sql);

    echo "Migration successful: Added description column to packages table.\n";

} catch (PDOException $e) {
    // Check if column already exists
    if (strpos($e->getMessage(), "Duplicate column name") !== false) {
        echo "Column 'description' already exists.\n";
    } else {
        echo "Migration failed: " . $e->getMessage() . "\n";
    }
}
