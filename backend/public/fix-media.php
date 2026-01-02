<?php
// Fix database media entries - set correct relative paths for all existing uploads

require_once __DIR__ . '/../src/Database.php';
$db = Database::getConnection();

echo "<h2>Fixing Package Media Paths</h2>";

// Get all package media with absolute paths
$stmt = $db->prepare("
    SELECT id, package_id, file_path 
    FROM package_media 
    WHERE file_path LIKE 'C:%' OR file_path LIKE '%xampp%'
");
$stmt->execute();
$badEntries = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo "<p>Found " . count($badEntries) . " entries with absolute paths</p>";

$updated = 0;
foreach($badEntries as $entry) {
    // Extract just the relative path
    if(preg_match('#/uploads/packages/.*#i', $entry['file_path'], $matches)) {
        $relativePath = $matches[0];
        
        $updateStmt = $db->prepare("UPDATE package_media SET file_path = ? WHERE id = ?");
        if($updateStmt->execute([$relativePath, $entry['id']])) {
            $updated++;
            echo "<p>✓ Fixed ID {$entry['id']}: {$relativePath}</p>";
        }
    }
}

echo "<p><strong>Updated: $updated entries</strong></p>";

// Show updated media
echo "<h3>Updated Media Entries</h3>";
$allStmt = $db->prepare("
    SELECT pm.id, pm.package_id, pm.file_path, pm.media_type, pm.display_order
    FROM package_media pm
    ORDER BY pm.package_id, pm.display_order
");
$allStmt->execute();
$allMedia = $allStmt->fetchAll(PDO::FETCH_ASSOC);

echo "<table border='1' cellpadding='10'>";
echo "<tr><th>ID</th><th>Package</th><th>Path</th><th>Type</th><th>Order</th></tr>";
foreach($allMedia as $m) {
    echo "<tr>";
    echo "<td>{$m['id']}</td>";
    echo "<td>{$m['package_id']}</td>";
    echo "<td style='max-width:300px;word-break:break-all;'>{$m['file_path']}</td>";
    echo "<td>{$m['media_type']}</td>";
    echo "<td>{$m['display_order']}</td>";
    echo "</tr>";
}
echo "</table>";

echo "<p><a href='/cuckoo/frontend'>Back to App</a></p>";
