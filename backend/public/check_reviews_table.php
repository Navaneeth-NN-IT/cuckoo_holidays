<?php
require_once __DIR__ . '/../src/Database.php';
$db = Database::getConnection();
try {
    $stmt = $db->query("DESCRIBE trip_reviews");
    print_r($stmt->fetchAll(PDO::FETCH_ASSOC));
} catch (Exception $e) {
    echo "Table trip_reviews does not exist";
}
