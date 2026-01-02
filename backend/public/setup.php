<?php
// Quick database setup check and initialization
// Run this once: http://localhost/cuckoo/backend/public/setup.php

$host = '127.0.0.1';
$user = 'root';
$pass = '';

try {
    // Connect without database to create it if needed
    $pdo = new PDO("mysql:host=$host;charset=utf8mb4", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo "<h2>Database Setup</h2>";
    
    // Create database
    $pdo->exec("CREATE DATABASE IF NOT EXISTS cuckoo CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci");
    echo "<p>✓ Database 'cuckoo' created/exists</p>";
    
    // Use the database
    $pdo->exec("USE cuckoo");
    
    // Read and execute the SQL file
    $sqlFile = __DIR__ . '/../../db/migrations/init.sql';
    if(file_exists($sqlFile)) {
        $sql = file_get_contents($sqlFile);
        
        // Split by semicolon and execute each statement
        $statements = array_filter(array_map('trim', explode(';', $sql)));
        
        foreach($statements as $statement) {
            if(empty($statement) || stripos($statement, 'SET FOREIGN_KEY_CHECKS') !== false) continue;
            try {
                $pdo->exec($statement);
            } catch(PDOException $e) {
                // Ignore "table already exists" errors
                if(strpos($e->getMessage(), 'already exists') === false) {
                    echo "<p style='color:orange'>⚠ " . htmlspecialchars($e->getMessage()) . "</p>";
                }
            }
        }
        
        echo "<p>✓ Tables created from init.sql</p>";
    } else {
        echo "<p style='color:red'>✗ SQL file not found at: $sqlFile</p>";
    }
    
    // Check if tables exist
    $tables = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
    echo "<h3>Tables in database:</h3><ul>";
    foreach($tables as $table) {
        echo "<li>$table</li>";
    }
    echo "</ul>";
    
    // Insert sample package if packages table is empty
    $count = $pdo->query("SELECT COUNT(*) FROM packages")->fetchColumn();
    if($count == 0) {
        $pdo->exec("
            INSERT INTO packages (
                package_name, slug, package_type, destination,
                duration_days, duration_nights, price_per_head,
                highlights, inclusions, exclusions, status
            ) VALUES (
                'Goa Beach Paradise', 'goa-beach-paradise-" . time() . "', 'domestic', 'Goa, India',
                4, 3, 15000,
                'Beach activities\nWater sports\nNightlife\nLocal cuisine',
                'Accommodation\nBreakfast and dinner\nTransportation\nSightseeing',
                'Lunch\nPersonal expenses\nWater sports fees\nEntry tickets',
                'active'
            )
        ");
        echo "<p>✓ Sample package added</p>";
    } else {
        echo "<p>✓ Packages table has $count package(s)</p>";
    }
    
    echo "<h3 style='color:green'>✓ Setup Complete!</h3>";
    echo "<p><a href='/cuckoo/backend/public/index.php/api/packages'>Test API: /api/packages</a></p>";
    echo "<p><a href='http://localhost:5173/admin/packages'>Go to Admin Packages</a></p>";
    
} catch(PDOException $e) {
    echo "<h3 style='color:red'>✗ Database Error</h3>";
    echo "<p>" . htmlspecialchars($e->getMessage()) . "</p>";
    echo "<p>Make sure XAMPP MySQL is running!</p>";
}
