<?php
// Background script to send trip status update emails
// Usage: php send_status_email.php <trip_id> <status>

require_once __DIR__ . '/../src/Database.php';
require_once __DIR__ . '/../src/EmailService.php';

// Set timezone to India Standard Time (same as app)
date_default_timezone_set('Asia/Kolkata');

if ($argc < 3) {
    echo "Usage: php send_status_email.php <trip_id> <status>\n";
    exit(1);
}

$tripId = $argv[1];
$status = $argv[2];

// Basic logging
$logFile = __DIR__ . '/../logs/email_queue.log';
if (!file_exists(dirname($logFile))) {
    mkdir(dirname($logFile), 0777, true);
}

function logMessage($msg) {
    global $logFile;
    $timestamp = date('Y-m-d H:i:s');
    file_put_contents($logFile, "[$timestamp] $msg\n", FILE_APPEND);
}

logMessage("Starting email job for Trip ID: $tripId, Status: $status");

try {
    $db = Database::getConnection();
    
    // Fetch trip details
    $tripStmt = $db->prepare("SELECT trip_name as title, start_date, end_date FROM trips WHERE id = ?");
    $tripStmt->execute([$tripId]);
    $trip = $tripStmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$trip) {
        logMessage("Error: Trip not found.");
        exit(1);
    }
    
    $trip['id'] = $tripId;

    // Fetch participants
    $partStmt = $db->prepare("
        SELECT u.name, u.email 
        FROM trip_participants tp
        JOIN users u ON tp.user_id = u.id
        WHERE tp.trip_id = ?
    ");
    $partStmt->execute([$tripId]);
    $participants = $partStmt->fetchAll(PDO::FETCH_ASSOC);

    if (empty($participants)) {
        logMessage("No participants found for trip.");
        exit(0);
    }

    logMessage("Found " . count($participants) . " participants. Sending emails...");

    // Send emails
    $emailService = new EmailService($db);
    $result = $emailService->sendTripStatusUpdate($trip, $participants, $status);
    
    logMessage("Job completed. Sent: " . ($result['sent'] ?? 0) . ", Failed: " . ($result['failed'] ?? 0));

} catch (Exception $e) {
    logMessage("Critical Error: " . $e->getMessage());
    exit(1);
}
