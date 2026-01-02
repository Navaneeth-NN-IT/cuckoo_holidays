<?php
// Script to generate OAuth 2.0 Refresh Token for Google Drive
// Run this in browser: http://localhost/cuckoo/backend/public/setup_google_auth.php

session_start();

$redirectUri = 'http://' . $_SERVER['HTTP_HOST'] . $_SERVER['PHP_SELF'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (isset($_POST['step']) && $_POST['step'] === '1') {
        // Step 1: Save Client ID/Secret and Redirect
        $_SESSION['client_id'] = $_POST['client_id'];
        $_SESSION['client_secret'] = $_POST['client_secret'];
        
        $authUrl = "https://accounts.google.com/o/oauth2/v2/auth?" . http_build_query([
            'scope' => 'https://www.googleapis.com/auth/drive.file',
            'access_type' => 'offline', // Critical for refresh token
            'include_granted_scopes' => 'true',
            'response_type' => 'code',
            'state' => 'state_parameter_passthrough_value',
            'redirect_uri' => $redirectUri,
            'client_id' => $_POST['client_id'],
            'prompt' => 'consent' // Force consent to ensure we get refresh token
        ]);
        
        header("Location: $authUrl");
        exit;
    }
}

// Step 2: Handle Callback
if (isset($_GET['code'])) {
    $code = $_GET['code'];
    $clientId = $_SESSION['client_id'];
    $clientSecret = $_SESSION['client_secret'];

    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, 'https://oauth2.googleapis.com/token');
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query([
        'code' => $code,
        'client_id' => $clientId,
        'client_secret' => $clientSecret,
        'redirect_uri' => $redirectUri,
        'grant_type' => 'authorization_code'
    ]));
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    
    $response = curl_exec($ch);
    curl_close($ch);
    
    $data = json_decode($response, true);
    
    if (isset($data['refresh_token'])) {
        $credentials = [
            'client_id' => $clientId,
            'client_secret' => $clientSecret,
            'refresh_token' => $data['refresh_token']
        ];
        
        $savePath = __DIR__ . '/../credentials.json';
        file_put_contents($savePath, json_encode($credentials, JSON_PRETTY_PRINT));
        
        $successMessage = "Success! credentials.json has been created.";
    } else {
        $errorMessage = "Failed to get refresh token. Response: " . $response;
    }
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Google Drive Backup Setup</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-900 text-white min-h-screen flex items-center justify-center p-4">
    <div class="max-w-md w-full bg-gray-800 rounded-xl p-8 border border-gray-700 shadow-2xl">
        <h1 class="text-2xl font-bold mb-6 text-center text-red-500">Google Drive Setup</h1>
        
        <?php if (isset($successMessage)): ?>
            <div class="bg-green-900/50 border border-green-500 text-green-200 p-4 rounded-lg mb-6">
                <?php echo $successMessage; ?>
            </div>
            <p class="text-gray-300 mb-4">You can now close this window and use the Backup button in the admin panel.</p>
        <?php elseif (isset($errorMessage)): ?>
            <div class="bg-red-900/50 border border-red-500 text-red-200 p-4 rounded-lg mb-6 break-words">
                <?php echo $errorMessage; ?>
            </div>
            <a href="setup_google_auth.php" class="block text-center text-blue-400 hover:underline">Try Again</a>
        <?php else: ?>
            <p class="text-gray-400 mb-6 text-sm">
                To enable free backups to your personal Google Drive, we need to link your account.
            </p>
            
            <form method="POST" class="space-y-4">
                <input type="hidden" name="step" value="1">
                
                <div>
                    <label class="block text-sm font-medium text-gray-300 mb-1">Client ID</label>
                    <input type="text" name="client_id" value="743411156986-0i70ngscmhmf7ei4i549aarqsg4p90tt.apps.googleusercontent.com" required class="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-red-500 focus:outline-none">
                </div>
                
                <div>
                    <label class="block text-sm font-medium text-gray-300 mb-1">Client Secret</label>
                    <input type="text" name="client_secret" value="" placeholder="Enter your new Client Secret" required class="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-red-500 focus:outline-none">
                </div>

                <div class="text-xs text-gray-500 mt-2">
                    <p>Redirect URI to add in Google Console:</p>
                    <code class="block bg-gray-900 p-2 rounded mt-1 select-all"><?php echo $redirectUri; ?></code>
                </div>

                <button type="submit" class="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition">
                    Connect Google Drive
                </button>
            </form>
        <?php endif; ?>
    </div>
</body>
</html>
