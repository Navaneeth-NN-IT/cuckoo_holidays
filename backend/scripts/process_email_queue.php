<?php
// Cron Job Script: Process Email Queue
// Run this script every minute via Cron: php /path/to/backend/scripts/process_email_queue.php

// Load DB Config if it exists (Production Environment)
if (file_exists(__DIR__ . '/../db_config.php')) {
    require_once __DIR__ . '/../db_config.php';
}

require_once __DIR__ . '/../src/Database.php';
require_once __DIR__ . '/../src/EmailService.php';

// Set timezone
date_default_timezone_set('Asia/Kolkata');

// Logging
$logFile = __DIR__ . '/../logs/cron_email.log';
if (!file_exists(dirname($logFile))) mkdir(dirname($logFile), 0777, true);

function logCron($msg) {
    global $logFile;
    $timestampedMsg = date('[Y-m-d H:i:s] ') . $msg . "\n";
    file_put_contents($logFile, $timestampedMsg, FILE_APPEND);
    echo $timestampedMsg;
}

logCron("Starting email queue processing...");

try {
    $db = Database::getConnection();
    $emailService = new EmailService($db);

    // 1. Fetch pending emails (limit 5 to prevent timeouts)
    $stmt = $db->prepare("
        SELECT * FROM email_queue 
        WHERE status = 'pending' 
        OR (status = 'failed' AND attempts < 3)
        ORDER BY created_at ASC 
        LIMIT 5
    ");
    $stmt->execute();
    $queueItems = $stmt->fetchAll(PDO::FETCH_ASSOC);

    if (empty($queueItems)) {
        logCron("No pending emails.");
        exit;
    }

    foreach ($queueItems as $item) {
        $id = $item['id'];
        $tripId = $item['trip_id'];
        $status = $item['status_type'];
        
        logCron("Processing Queue ID: $id (Trip: $tripId, Status: $status)");

        // Increment attempts
        $db->prepare("UPDATE email_queue SET attempts = attempts + 1 WHERE id = ?")->execute([$id]);

        // Fetch Trip Details
        $tripStmt = $db->prepare("SELECT id, trip_name as title, start_date, end_date, trip_code FROM trips WHERE id = ?");
        $tripStmt->execute([$tripId]);
        $trip = $tripStmt->fetch(PDO::FETCH_ASSOC);

        if (!$trip) {
            logCron("Error: Trip $tripId not found.");
            $db->prepare("UPDATE email_queue SET status = 'failed', error_message = 'Trip not found' WHERE id = ?")->execute([$id]);
            continue;
        }

        // Fetch Participants
        $partStmt = $db->prepare("
            SELECT u.name, u.email 
            FROM trip_participants tp
            JOIN users u ON tp.user_id = u.id
            WHERE tp.trip_id = ?
        ");
        $partStmt->execute([$tripId]);
        $participants = $partStmt->fetchAll(PDO::FETCH_ASSOC);

        if (empty($participants)) {
            logCron("Warning: No participants for Trip $tripId.");
            $db->prepare("UPDATE email_queue SET status = 'sent', error_message = 'No participants' WHERE id = ?")->execute([$id]);
            continue;
        }

        // Send Email
        $result = $emailService->sendTripStatusUpdate($trip, $participants, $status);

        if ($result['failed'] === 0) {
            $db->prepare("UPDATE email_queue SET status = 'sent', processed_at = NOW() WHERE id = ?")->execute([$id]);
            logCron("Success: Sent to {$result['sent']} participants.");
        } else {
            $errorMsg = implode("; ", $result['errors']);
            $db->prepare("UPDATE email_queue SET status = 'failed', error_message = ? WHERE id = ?")->execute([$errorMsg, $id]);
            logCron("Partial/Full Failure: $errorMsg");
        }
    }

} catch (Exception $e) {
    logCron("Fatal Error: " . $e->getMessage());
}

logCron("Finished.");
