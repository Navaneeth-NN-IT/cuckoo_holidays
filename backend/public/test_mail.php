<?php
// Enable error reporting
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

require_once __DIR__ . '/../src/SMTPMailer.php';

$message = '';
$status = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $to = $_POST['to'] ?? '';
    
    if (filter_var($to, FILTER_VALIDATE_EMAIL)) {
        // Credentials from EmailService.php
        $smtpUser = 'bookings@cuckooholidays.in';
        $smtpPass = 'Cuckoo@123#';
        
        $mailer = new SMTPMailer($smtpUser, $smtpPass);
        
        $subject = "Test Email from Cuckoo Holidays";
        $body = "<h1>It Works!</h1><p>This is a test email sent from the Cuckoo Holidays backend to verify SMTP configuration.</p><p>Time: " . date('Y-m-d H:i:s') . "</p>";
        $fromName = "Cuckoo Holidays Test";
        $fromEmail = $smtpUser; // Reply-to
        
        if ($mailer->send($to, $subject, $body, $fromName, $fromEmail)) {
            $status = 'success';
            $message = "Email successfully sent to $to";
        } else {
            $status = 'error';
            $message = "Failed to send email: " . $mailer->lastError;
        }
    } else {
        $status = 'error';
        $message = "Invalid email address";
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SMTP Test</title>
    <style>
        body { font-family: system-ui, -apple-system, sans-serif; background: #111; color: #eee; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; }
        .container { background: #222; padding: 2rem; rounded: 8px; border: 1px solid #333; width: 100%; max-width: 400px; }
        h1 { margin-top: 0; color: #fff; }
        input[type="email"] { width: 100%; padding: 10px; margin: 10px 0; background: #333; border: 1px solid #444; color: #fff; border-radius: 4px; box-sizing: border-box; }
        button { width: 100%; padding: 10px; background: #fc0b05; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; }
        button:hover { background: #d00904; }
        .alert { padding: 10px; margin-bottom: 15px; border-radius: 4px; }
        .alert.success { background: #1b4d1b; color: #aaddaa; border: 1px solid #2d6d2d; }
        .alert.error { background: #4d1b1b; color: #ddaaaa; border: 1px solid #6d2d2d; }
    </style>
</head>
<body>
    <div class="container">
        <h1>SMTP Test</h1>
        
        <?php if ($message): ?>
            <div class="alert <?php echo $status; ?>">
                <?php echo htmlspecialchars($message); ?>
            </div>
        <?php endif; ?>

        <form method="POST">
            <label for="to">Send Test Email To:</label>
            <input type="email" name="to" id="to" placeholder="Enter recipient email" required>
            <button type="submit">Send Test Email</button>
        </form>
        
        <div style="margin-top: 20px; font-size: 0.8em; color: #888;">
            Using credentials for: <strong>bookings@cuckooholidays.in</strong>
        </div>
    </div>
</body>
</html>
