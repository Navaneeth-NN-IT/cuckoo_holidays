<?php
/**
 * Database Synchronization Tool
 * 
 * Usage:
 * 1. LOCALHOST: Run this script with ?action=export to download db_snapshot.json
 * 2. HOSTINGER: Upload db_snapshot.json to the same directory as this script.
 * 3. HOSTINGER: Run this script with ?action=import to sync structure and data.
 * 
 * SECURITY WARNING: Delete this script after use!
 */

require_once '../src/Database.php';

// Configuration
define('SNAPSHOT_FILE', 'db_snapshot.json');
header('Content-Type: text/html; charset=utf-8');

$action = $_GET['action'] ?? 'view';
$db = Database::getConnection();

function getTableStructure($db, $table) {
    $stmt = $db->query("SHOW CREATE TABLE `$table`");
    $row = $stmt->fetch(PDO::FETCH_NUM);
    return $row[1]; // The CREATE TABLE statement
}

function getTableColumns($db, $table) {
    $stmt = $db->query("DESCRIBE `$table`");
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

function getTableData($db, $table) {
    $stmt = $db->query("SELECT * FROM `$table`");
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

// --- EXPORT LOGIC ---
if ($action === 'export') {
    try {
        $tables = [];
        $stmt = $db->query("SHOW TABLES");
        while ($row = $stmt->fetch(PDO::FETCH_NUM)) {
            $tables[] = $row[0];
        }

        $snapshot = [];
        foreach ($tables as $table) {
            $snapshot[$table] = [
                'create_sql' => getTableStructure($db, $table),
                'columns' => getTableColumns($db, $table),
                'data' => getTableData($db, $table)
            ];
        }

        header('Content-Type: application/json');
        header('Content-Disposition: attachment; filename="db_snapshot.json"');
        echo json_encode($snapshot, JSON_PRETTY_PRINT);
        exit;
    } catch (Exception $e) {
        die("Export Error: " . $e->getMessage());
    }
}

// --- IMPORT LOGIC ---
if ($action === 'import') {
    echo "<h1>Database Sync Report</h1>";
    echo "<pre>";
    
    if (!file_exists(SNAPSHOT_FILE)) {
        die("Error: " . SNAPSHOT_FILE . " not found. Please upload it first.");
    }

    $snapshot = json_decode(file_get_contents(SNAPSHOT_FILE), true);
    if (!$snapshot) {
        die("Error: Invalid JSON in snapshot file.");
    }

    try {
        $db->exec("SET FOREIGN_KEY_CHECKS=0");
        
        // Get current tables
        $currentTables = [];
        $stmt = $db->query("SHOW TABLES");
        while ($row = $stmt->fetch(PDO::FETCH_NUM)) {
            $currentTables[] = $row[0];
        }

        foreach ($snapshot as $tableName => $info) {
            echo "Processing table: <strong>$tableName</strong>... ";

            // 1. Create Table if missing
            if (!in_array($tableName, $currentTables)) {
                echo "<span style='color:green'>MISSING - Creating...</span>\n";
                $db->exec($info['create_sql']);
                
                // Insert all data for new table
                if (!empty($info['data'])) {
                    insertData($db, $tableName, $info['data']);
                }
                echo "Done.\n";
                continue;
            }

            // 2. Check for missing columns
            echo "Exists. Checking columns... ";
            $currentColumns = getTableColumns($db, $tableName);
            $currentColNames = array_column($currentColumns, 'Field');
            
            $colsAdded = 0;
            foreach ($info['columns'] as $col) {
                if (!in_array($col['Field'], $currentColNames)) {
                    // Construct ALTER TABLE
                    $def = $col['Type'];
                    if ($col['Null'] === 'NO') $def .= " NOT NULL";
                    if ($col['Default'] !== null) $def .= " DEFAULT '" . $col['Default'] . "'";
                    else if ($col['Null'] === 'YES') $def .= " DEFAULT NULL";
                    if ($col['Extra']) $def .= " " . $col['Extra'];

                    // Add after the previous column (to maintain order roughly)
                    // Finding previous column in snapshot
                    $prevCol = null;
                    foreach($info['columns'] as $c) {
                        if ($c['Field'] === $col['Field']) break;
                        $prevCol = $c['Field'];
                    }
                    $after = $prevCol ? " AFTER `$prevCol`" : "";

                    $sql = "ALTER TABLE `$tableName` ADD COLUMN `{$col['Field']}` $def $after";
                    try {
                        $db->exec($sql);
                        echo "\n  + Added column: {$col['Field']}";
                        $colsAdded++;
                    } catch (Exception $e) {
                        echo "\n  ! Failed to add column {$col['Field']}: " . $e->getMessage();
                    }
                }
            }
            
            if ($colsAdded == 0) echo "Schema OK. ";

            // 3. Sync Data (Insert Missing)
            if (!empty($info['data'])) {
                $inserted = insertData($db, $tableName, $info['data']);
                if ($inserted > 0) echo "Inserted $inserted missing rows.";
            }
            
            echo "\n";
        }

        $db->exec("SET FOREIGN_KEY_CHECKS=1");
        echo "\n\n<strong>Sync Completed Successfully!</strong>";

    } catch (Exception $e) {
        echo "\n\n<strong style='color:red'>Fatal Error: " . $e->getMessage() . "</strong>";
    }
    echo "</pre>";
    exit;
}

function insertData($db, $table, $rows) {
    if (empty($rows)) return 0;
    
    $count = 0;
    $columns = array_keys($rows[0]);
    $colsList = "`" . implode("`, `", $columns) . "`";
    $placeholders = implode(", ", array_fill(0, count($columns), "?"));
    
    // Use INSERT IGNORE to skip existing primary keys
    $sql = "INSERT IGNORE INTO `$table` ($colsList) VALUES ($placeholders)";
    $stmt = $db->prepare($sql);

    foreach ($rows as $row) {
        try {
            $stmt->execute(array_values($row));
            if ($stmt->rowCount() > 0) $count++;
        } catch (Exception $e) {
            // Ignore errors for individual rows
        }
    }
    return $count;
}

?>
<!DOCTYPE html>
<html>
<head>
    <title>DB Sync Tool</title>
    <style>
        body { font-family: sans-serif; padding: 2rem; line-height: 1.5; }
        .btn { display: inline-block; padding: 10px 20px; background: #007bff; color: white; text-decoration: none; border-radius: 5px; margin-right: 10px; }
        .btn-green { background: #28a745; }
        .warning { background: #fff3cd; color: #856404; padding: 1rem; border: 1px solid #ffeeba; border-radius: 5px; margin-bottom: 2rem; }
    </style>
</head>
<body>
    <h1>Database Synchronization Tool</h1>
    
    <div class="warning">
        <strong>WARNING:</strong> This tool modifies your database. 
        Always backup your database before running the import!
    </div>

    <h2>Step 1: Localhost</h2>
    <p>Run this on your local machine to download the snapshot.</p>
    <a href="?action=export" class="btn">Download db_snapshot.json</a>

    <hr style="margin: 2rem 0;">

    <h2>Step 2: Hostinger (Live Server)</h2>
    <p>1. Upload the <code>db_snapshot.json</code> file to the same folder as this script (<code>backend/public/</code>).</p>
    <p>2. Click the button below to sync structure and data.</p>
    <a href="?action=import" class="btn btn-green" onclick="return confirm('Are you sure? This will modify the database.')">Start Sync Import</a>
</body>
</html>
