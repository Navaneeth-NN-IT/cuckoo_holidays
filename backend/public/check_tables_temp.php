<?php
require_once __DIR__ . '/../src/Database.php';

try {
    $db = Database::getConnection();
    $stmt = $db->query("SHOW TABLES");
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    echo json_encode($tables);
} catch (Exception $e) {
    echo $e->getMessage();
}
