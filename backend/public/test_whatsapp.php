<?php
/**
 * WhatsApp Cloud API Test Page
 * 
 * Prerequisites:
 * 1. Create a Meta Developer account at https://developers.facebook.com/
 * 2. Create a new app and add WhatsApp product
 * 3. Set up a WhatsApp Business account
 * 4. Get your Phone Number ID and Access Token from the WhatsApp > API Setup
 * 
 * Free Tier Limits:
 * - 1,000 free service conversations per month
 * - 250 free marketing conversations per month
 */

header('Content-Type: text/html; charset=UTF-8');

// Configuration - Replace these with your actual credentials
$config = [
    'phone_number_id' => $_POST['phone_number_id'] ?? '',
    'access_token' => $_POST['access_token'] ?? '',
    'recipient' => $_POST['recipient'] ?? '',
    'message' => $_POST['message'] ?? 'Hello from Cuckoo Holidays! This is a test message.',
    'api_version' => 'v18.0' // Latest stable version
];

$result = null;
$error = null;

// Handle form submission
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['send_test'])) {
    
    // Validate inputs
    if (empty($config['phone_number_id'])) {
        $error = 'Phone Number ID is required';
    } elseif (empty($config['access_token'])) {
        $error = 'Access Token is required';
    } elseif (empty($config['recipient'])) {
        $error = 'Recipient phone number is required';
    } else {
        // Format recipient number (remove spaces, dashes, ensure country code)
        $recipient = preg_replace('/[^0-9]/', '', $config['recipient']);
        
        // Add India country code if not present (assuming India)
        if (strlen($recipient) === 10) {
            $recipient = '91' . $recipient;
        }
        
        // WhatsApp Cloud API endpoint
        $url = "https://graph.facebook.com/{$config['api_version']}/{$config['phone_number_id']}/messages";
        
        // Message payload
        $payload = [
            'messaging_product' => 'whatsapp',
            'recipient_type' => 'individual',
            'to' => $recipient,
            'type' => 'text',
            'text' => [
                'preview_url' => false,
                'body' => $config['message']
            ]
        ];
        
        // Send request using cURL
        $ch = curl_init();
        curl_setopt_array($ch, [
            CURLOPT_URL => $url,
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => json_encode($payload),
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $config['access_token'],
                'Content-Type: application/json'
            ],
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_TIMEOUT => 30
        ]);
        
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlError = curl_error($ch);
        curl_close($ch);
        
        if ($curlError) {
            $error = 'cURL Error: ' . $curlError;
        } else {
            $result = [
                'http_code' => $httpCode,
                'response' => json_decode($response, true),
                'raw_response' => $response,
                'sent_to' => $recipient,
                'payload' => $payload
            ];
        }
    }
}

// Handle template message test
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['send_template'])) {
    
    if (empty($config['phone_number_id']) || empty($config['access_token']) || empty($config['recipient'])) {
        $error = 'All fields are required for template message';
    } else {
        $recipient = preg_replace('/[^0-9]/', '', $config['recipient']);
        if (strlen($recipient) === 10) {
            $recipient = '91' . $recipient;
        }
        
        $url = "https://graph.facebook.com/{$config['api_version']}/{$config['phone_number_id']}/messages";
        
        // Template message payload (using hello_world template which is pre-approved)
        $payload = [
            'messaging_product' => 'whatsapp',
            'recipient_type' => 'individual',
            'to' => $recipient,
            'type' => 'template',
            'template' => [
                'name' => 'hello_world', // Pre-approved template
                'language' => [
                    'code' => 'en_US'
                ]
            ]
        ];
        
        $ch = curl_init();
        curl_setopt_array($ch, [
            CURLOPT_URL => $url,
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => json_encode($payload),
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $config['access_token'],
                'Content-Type: application/json'
            ],
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_TIMEOUT => 30
        ]);
        
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlError = curl_error($ch);
        curl_close($ch);
        
        if ($curlError) {
            $error = 'cURL Error: ' . $curlError;
        } else {
            $result = [
                'http_code' => $httpCode,
                'response' => json_decode($response, true),
                'raw_response' => $response,
                'sent_to' => $recipient,
                'payload' => $payload,
                'type' => 'template'
            ];
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>WhatsApp Cloud API Test - Cuckoo Holidays</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            min-height: 100vh;
            padding: 40px 20px;
            color: #fff;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
        }
        h1 {
            text-align: center;
            margin-bottom: 10px;
            color: #25D366;
        }
        .subtitle {
            text-align: center;
            color: #888;
            margin-bottom: 30px;
        }
        .card {
            background: rgba(255,255,255,0.05);
            border-radius: 16px;
            padding: 30px;
            margin-bottom: 20px;
            border: 1px solid rgba(255,255,255,0.1);
        }
        .card h2 {
            color: #25D366;
            margin-bottom: 20px;
            font-size: 1.2em;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .form-group {
            margin-bottom: 20px;
        }
        label {
            display: block;
            margin-bottom: 8px;
            color: #ccc;
            font-size: 14px;
        }
        input, textarea {
            width: 100%;
            padding: 12px 16px;
            border: 1px solid rgba(255,255,255,0.2);
            border-radius: 8px;
            background: rgba(0,0,0,0.3);
            color: #fff;
            font-size: 14px;
            transition: border-color 0.3s;
        }
        input:focus, textarea:focus {
            outline: none;
            border-color: #25D366;
        }
        textarea {
            resize: vertical;
            min-height: 100px;
        }
        .btn {
            padding: 12px 24px;
            border: none;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s;
            margin-right: 10px;
            margin-top: 10px;
        }
        .btn-primary {
            background: #25D366;
            color: #fff;
        }
        .btn-primary:hover {
            background: #128C7E;
        }
        .btn-secondary {
            background: rgba(255,255,255,0.1);
            color: #fff;
            border: 1px solid rgba(255,255,255,0.2);
        }
        .btn-secondary:hover {
            background: rgba(255,255,255,0.2);
        }
        .alert {
            padding: 16px;
            border-radius: 8px;
            margin-bottom: 20px;
        }
        .alert-success {
            background: rgba(37, 211, 102, 0.2);
            border: 1px solid #25D366;
            color: #25D366;
        }
        .alert-error {
            background: rgba(220, 53, 69, 0.2);
            border: 1px solid #dc3545;
            color: #ff6b6b;
        }
        .result-box {
            background: #0d1117;
            border-radius: 8px;
            padding: 20px;
            margin-top: 20px;
            overflow-x: auto;
        }
        .result-box pre {
            color: #58a6ff;
            font-size: 13px;
            white-space: pre-wrap;
            word-wrap: break-word;
        }
        .info-box {
            background: rgba(0, 123, 255, 0.1);
            border: 1px solid rgba(0, 123, 255, 0.3);
            border-radius: 8px;
            padding: 16px;
            margin-bottom: 20px;
        }
        .info-box h3 {
            color: #58a6ff;
            margin-bottom: 10px;
            font-size: 14px;
        }
        .info-box ul {
            margin-left: 20px;
            color: #888;
            font-size: 13px;
        }
        .info-box li {
            margin-bottom: 5px;
        }
        .info-box a {
            color: #58a6ff;
        }
        .badge {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
        }
        .badge-success {
            background: #25D366;
            color: #fff;
        }
        .badge-error {
            background: #dc3545;
            color: #fff;
        }
        .divider {
            height: 1px;
            background: rgba(255,255,255,0.1);
            margin: 20px 0;
        }
        .help-text {
            font-size: 12px;
            color: #666;
            margin-top: 5px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>📱 WhatsApp Cloud API Test</h1>
        <p class="subtitle">Cuckoo Holidays - Message Testing Tool</p>
        
        <!-- Setup Instructions -->
        <div class="info-box">
            <h3>📋 Setup Instructions</h3>
            <ul>
                <li>Go to <a href="https://developers.facebook.com/" target="_blank">Meta Developers</a> and create an app</li>
                <li>Add "WhatsApp" product to your app</li>
                <li>Navigate to WhatsApp > API Setup</li>
                <li>Copy your <strong>Phone Number ID</strong> and <strong>Access Token</strong></li>
                <li>Add test phone numbers in WhatsApp > API Setup > To field</li>
                <li><strong>Note:</strong> For free tier, you can only message numbers added as test numbers</li>
            </ul>
        </div>
        
        <?php if ($error): ?>
        <div class="alert alert-error">
            ❌ <?= htmlspecialchars($error) ?>
        </div>
        <?php endif; ?>
        
        <?php if ($result): ?>
        <div class="card">
            <h2>
                <?php if ($result['http_code'] === 200): ?>
                    <span class="badge badge-success">✓ Success</span>
                <?php else: ?>
                    <span class="badge badge-error">✗ Failed</span>
                <?php endif; ?>
                API Response
            </h2>
            
            <p style="color: #888; margin-bottom: 15px;">
                HTTP Status: <?= $result['http_code'] ?> | 
                Sent to: +<?= $result['sent_to'] ?> |
                Type: <?= $result['type'] ?? 'text' ?>
            </p>
            
            <div class="result-box">
                <pre><?= htmlspecialchars(json_encode($result['response'], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)) ?></pre>
            </div>
            
            <div class="divider"></div>
            
            <details>
                <summary style="cursor: pointer; color: #888;">View Request Payload</summary>
                <div class="result-box" style="margin-top: 10px;">
                    <pre><?= htmlspecialchars(json_encode($result['payload'], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)) ?></pre>
                </div>
            </details>
        </div>
        <?php endif; ?>
        
        <!-- Test Form -->
        <form method="POST" class="card">
            <h2>🔧 Configuration</h2>
            
            <div class="form-group">
                <label>Phone Number ID *</label>
                <input type="text" name="phone_number_id" value="<?= htmlspecialchars($config['phone_number_id']) ?>" 
                       placeholder="e.g., 123456789012345" required>
                <p class="help-text">Found in WhatsApp > API Setup > Phone Number ID</p>
            </div>
            
            <div class="form-group">
                <label>Access Token *</label>
                <input type="password" name="access_token" value="<?= htmlspecialchars($config['access_token']) ?>" 
                       placeholder="Your temporary or permanent access token" required>
                <p class="help-text">Get temporary token from API Setup or create permanent token in System Users</p>
            </div>
            
            <div class="form-group">
                <label>Recipient Phone Number *</label>
                <input type="text" name="recipient" value="<?= htmlspecialchars($config['recipient']) ?>" 
                       placeholder="e.g., 919876543210 or 9876543210" required>
                <p class="help-text">Must be a verified test number (with country code, e.g., 91 for India)</p>
            </div>
            
            <div class="divider"></div>
            
            <h2>💬 Send Text Message</h2>
            
            <div class="form-group">
                <label>Message</label>
                <textarea name="message" placeholder="Enter your test message here..."><?= htmlspecialchars($config['message']) ?></textarea>
            </div>
            
            <button type="submit" name="send_test" class="btn btn-primary">
                📤 Send Text Message
            </button>
            
            <button type="submit" name="send_template" class="btn btn-secondary">
                📋 Send Template (hello_world)
            </button>
        </form>
        
        <!-- Message Templates Info -->
        <div class="card">
            <h2>📝 About Message Templates</h2>
            <p style="color: #888; font-size: 14px; line-height: 1.6;">
                <strong>Important:</strong> To send messages to users who haven't messaged you first, you must use 
                approved message templates. The <code>hello_world</code> template is pre-approved for testing.
            </p>
            <br>
            <p style="color: #888; font-size: 14px; line-height: 1.6;">
                For production use with Cuckoo Holidays, you'll need to create and get approval for custom templates like:
            </p>
            <ul style="color: #888; font-size: 14px; margin-left: 20px; margin-top: 10px;">
                <li><strong>trip_confirmation</strong> - Send when user joins a trip</li>
                <li><strong>trip_reminder</strong> - Send 1 day before trip starts</li>
                <li><strong>payment_received</strong> - Confirm payment receipt</li>
                <li><strong>trip_update</strong> - Send itinerary changes</li>
            </ul>
        </div>
        
        <!-- Free Tier Info -->
        <div class="card">
            <h2>💰 Free Tier Limits</h2>
            <ul style="color: #888; font-size: 14px; margin-left: 20px;">
                <li><strong>1,000</strong> free service conversations/month (user-initiated)</li>
                <li><strong>250</strong> free marketing conversations/month (business-initiated)</li>
                <li>Unlimited test messages to verified test numbers</li>
                <li>No setup cost or monthly fees</li>
            </ul>
        </div>
    </div>
</body>
</html>
