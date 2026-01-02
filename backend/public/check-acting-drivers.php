<?php
require_once __DIR__ . '/../src/Database.php';

header('Content-Type: application/json');

try {
    $db = Database::getConnection();
    
    // Check if table exists
    $stmt = $db->query("SHOW TABLES LIKE 'acting_drivers'");
    $tableExists = $stmt->rowCount() > 0;
    
    // Check columns if table exists
    $columns = [];
    if ($tableExists) {
        $stmt = $db->query("DESCRIBE acting_drivers");
        $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    echo json_encode([
        'success' => true,
        'table_exists' => $tableExists,
        'columns' => $columns
    ], JSON_PRETTY_PRINT);
    
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
