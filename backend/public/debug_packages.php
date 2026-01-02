<?php
require_once __DIR__ . '/../src/Database.php';

try {
    $db = Database::getConnection();

    $stmt = $db->query("SELECT id, package_name, status, package_type FROM packages");
    $packages = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo "Total packages: " . count($packages) . "\n";
    foreach ($packages as $pkg) {
        echo "ID: {$pkg['id']}, Name: {$pkg['package_name']}, Status: {$pkg['status']}, Type: {$pkg['package_type']}\n";
    }

} catch (PDOException $e) {
    echo "Error: " . $e->getMessage();
}
