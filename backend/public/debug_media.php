<?php
require_once __DIR__ . '/../src/Database.php';

$db = Database::getConnection();
$stmt = $db->query("SELECT * FROM package_media WHERE file_path LIKE '%1765714143%'");
$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

header('Content-Type: application/json');
echo json_encode($rows, JSON_PRETTY_PRINT);
