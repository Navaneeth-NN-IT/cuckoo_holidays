<?php
require_once __DIR__ . '/../src/Database.php';

header('Content-Type: application/json');

try {
    $db = Database::getConnection();
    
    // Get all tables
    $stmt = $db->query("SHOW TABLES");
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    $schema = [];
    
    foreach ($tables as $table) {
        // Get columns for each table
        $stmt = $db->query("DESCRIBE $table");
        $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Get table creation statement
        $stmt = $db->query("SHOW CREATE TABLE $table");
        $createTable = $stmt->fetch(PDO::FETCH_ASSOC);
        
        $schema[$table] = [
            'columns' => $columns,
            'create_statement' => $createTable['Create Table'] ?? ''
        ];
    }
    
    echo json_encode([
        'success' => true,
        'database' => 'cuckoo',
        'table_count' => count($tables),
        'tables' => array_keys($schema),
        'schema' => $schema
    ], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
    
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>
