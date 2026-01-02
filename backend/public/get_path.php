<?php
// Upload this file to your server at: backend/public/get_path.php
// Then visit it in your browser: http://yourdomain.com/backend/public/get_path.php

echo "<h1>Cron Job Command Generator</h1>";

$currentDir = __DIR__; // e.g., /home/u123/domains/example.com/public_html/backend/public
$rootDir = dirname($currentDir); // e.g., /home/u123/domains/example.com/public_html/backend
$scriptPath = $rootDir . '/scripts/process_email_queue.php';

if (file_exists($scriptPath)) {
    echo "<p style='color: green; font-weight: bold;'>✅ Script found!</p>";
    echo "<p>Copy and paste this command into your Hostinger Cron Job:</p>";
    echo "<pre style='background: #f0f0f0; padding: 15px; font-size: 16px;'>/usr/bin/php " . $scriptPath . "</pre>";
} else {
    echo "<p style='color: red; font-weight: bold;'>❌ Script NOT found at expected location:</p>";
    echo "<pre>" . $scriptPath . "</pre>";
    echo "<p>Please check if you uploaded the 'backend/scripts' folder correctly.</p>";
}
