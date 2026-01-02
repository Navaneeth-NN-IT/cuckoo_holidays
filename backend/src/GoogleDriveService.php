<?php

class GoogleDriveService {
    private $credentials;
    private $token;

    public function __construct($credentialsPath) {
        if (!extension_loaded('openssl')) {
            throw new Exception("OpenSSL PHP extension is required.");
        }
        if (!extension_loaded('curl')) {
            throw new Exception("cURL PHP extension is required.");
        }
        if (!file_exists($credentialsPath)) {
            throw new Exception("Google Drive credentials file not found at: $credentialsPath");
        }
        $this->credentials = json_decode(file_get_contents($credentialsPath), true);
        if (!$this->credentials) {
            throw new Exception("Invalid JSON in credentials file");
        }
    }

    private function getAccessToken() {
        if ($this->token) return $this->token;

        // Check if we are using Service Account (JSON with private_key) or OAuth (client_id + refresh_token)
        if (isset($this->credentials['private_key'])) {
            return $this->getServiceAccountAccessToken();
        } elseif (isset($this->credentials['refresh_token'])) {
            return $this->getOAuthAccessToken();
        } else {
            throw new Exception("Invalid credentials format. Must contain 'private_key' (Service Account) or 'refresh_token' (OAuth).");
        }
    }

    private function getOAuthAccessToken() {
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, 'https://oauth2.googleapis.com/token');
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query([
            'client_id' => $this->credentials['client_id'],
            'client_secret' => $this->credentials['client_secret'],
            'refresh_token' => $this->credentials['refresh_token'],
            'grant_type' => 'refresh_token'
        ]));
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($httpCode !== 200) {
            throw new Exception("Failed to refresh access token: $response");
        }

        $data = json_decode($response, true);
        $this->token = $data['access_token'];
        return $this->token;
    }

    private function getServiceAccountAccessToken() {
        $header = json_encode(['alg' => 'RS256', 'typ' => 'JWT']);
        $now = time();
        $payload = json_encode([
            'iss' => $this->credentials['client_email'],
            'scope' => 'https://www.googleapis.com/auth/drive.file',
            'aud' => 'https://oauth2.googleapis.com/token',
            'exp' => $now + 3600,
            'iat' => $now
        ]);

        $base64UrlHeader = $this->base64UrlEncode($header);
        $base64UrlPayload = $this->base64UrlEncode($payload);

        $signature = '';
        $success = openssl_sign(
            "$base64UrlHeader.$base64UrlPayload",
            $signature,
            $this->credentials['private_key'],
            'SHA256'
        );

        if (!$success) {
            throw new Exception("Failed to sign JWT");
        }

        $jwt = "$base64UrlHeader.$base64UrlPayload." . $this->base64UrlEncode($signature);

        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, 'https://oauth2.googleapis.com/token');
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query([
            'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
            'assertion' => $jwt
        ]));
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($httpCode !== 200) {
            throw new Exception("Failed to get access token: $response");
        }

        $data = json_decode($response, true);
        $this->token = $data['access_token'];
        return $this->token;
    }

    public function uploadFile($filePath, $mimeType = 'application/octet-stream', $folderId = null) {
        $accessToken = $this->getAccessToken();
        $fileName = basename($filePath);
        $fileSize = filesize($filePath);

        // 1. Initiate Resumable Upload
        $metadata = ['name' => $fileName];
        if ($folderId) {
            $metadata['parents'] = [$folderId];
        }

        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, 'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable');
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            "Authorization: Bearer $accessToken",
            "Content-Type: application/json; charset=UTF-8",
            "X-Upload-Content-Type: $mimeType",
            "X-Upload-Content-Length: $fileSize"
        ]);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($metadata));
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_HEADER, true); // We need headers to get 'Location'

        $response = curl_exec($ch);
        $headerSize = curl_getinfo($ch, CURLINFO_HEADER_SIZE);
        $headers = substr($response, 0, $headerSize);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($httpCode !== 200) {
            throw new Exception("Failed to initiate resumable upload: $response");
        }

        // Extract Upload URL from Location header
        if (!preg_match('/Location: (.*)\r\n/i', $headers, $matches)) {
            throw new Exception("Failed to get upload location from headers");
        }
        $uploadUrl = trim($matches[1]);

        // 2. Upload File Content (Chunked)
        $chunkSize = 5 * 1024 * 1024; // 5MB chunks (Google requires multiples of 256KB)
        $handle = fopen($filePath, 'rb');
        if (!$handle) {
            throw new Exception("Failed to open file for reading");
        }

        $offset = 0;
        $debugLog = __DIR__ . '/../backup_debug.log';
        file_put_contents($debugLog, "[" . date('Y-m-d H:i:s') . "] Upload URL: $uploadUrl\n", FILE_APPEND);

        while (!feof($handle)) {
            // Read chunk
            $chunk = fread($handle, $chunkSize);
            $bytesRead = strlen($chunk);
            
            if ($bytesRead === 0) break;

            $nextOffset = $offset + $bytesRead;
            
            // Google Drive requires Content-Range: bytes start-end/total
            // end is inclusive, so it's nextOffset - 1
            $range = "bytes $offset-" . ($nextOffset - 1) . "/$fileSize";
            
            file_put_contents($debugLog, "[" . date('Y-m-d H:i:s') . "] Uploading chunk: $range\n", FILE_APPEND);

            $ch = curl_init();
            curl_setopt($ch, CURLOPT_URL, $uploadUrl);
            curl_setopt($ch, CURLOPT_CUSTOMREQUEST, 'PUT'); // Use CUSTOMREQUEST PUT instead of CURLOPT_PUT
            curl_setopt($ch, CURLOPT_POSTFIELDS, $chunk); // Send chunk as body
            curl_setopt($ch, CURLOPT_HTTPHEADER, [
                "Content-Length: $bytesRead",
                "Content-Range: $range",
                "Content-Type: $mimeType"
            ]);
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            
            $response = curl_exec($ch);
            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);

            // 308 Resume Incomplete is expected for all chunks except the last one
            // 200/201 Created is expected for the last chunk
            if ($httpCode !== 308 && $httpCode !== 200 && $httpCode !== 201) {
                fclose($handle);
                throw new Exception("Chunk upload failed at offset $offset. HTTP Code: $httpCode. Response: $response");
            }

            $offset = $nextOffset;
            
            // Free memory
            unset($chunk);
            gc_collect_cycles();
        }

        fclose($handle);

        return json_decode($response, true);
    }

    private function base64UrlEncode($data) {
        return str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($data));
    }
}
