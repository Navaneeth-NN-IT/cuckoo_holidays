<?php
require_once __DIR__ . '/../src/Database.php';
$db = Database::getConnection();
$stmt = $db->query("SELECT * FROM users");
$users = $stmt->fetchAll(PDO::FETCH_ASSOC);
print_r($users);
