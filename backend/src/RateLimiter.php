<?php
/**
 * Simple file-based rate limiter for API endpoints
 * Limits requests per IP address within a time window
 */

class RateLimiter {
    private $cacheDir;
    private $maxAttempts;
    private $windowSeconds;
    
    public function __construct($maxAttempts = 5, $windowSeconds = 900) {
        $this->cacheDir = __DIR__ . '/../logs/rate_limit/';
        $this->maxAttempts = $maxAttempts;
        $this->windowSeconds = $windowSeconds;
        
        if (!file_exists($this->cacheDir)) {
            @mkdir($this->cacheDir, 0755, true);
        }
    }
    
    /**
     * Get client IP address
     */
    private function getClientIp() {
        $ip = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
        
        // Check for proxy headers (be careful with these in production)
        if (isset($_SERVER['HTTP_X_FORWARDED_FOR'])) {
            $forwarded = explode(',', $_SERVER['HTTP_X_FORWARDED_FOR']);
            $ip = trim($forwarded[0]);
        } elseif (isset($_SERVER['HTTP_X_REAL_IP'])) {
            $ip = $_SERVER['HTTP_X_REAL_IP'];
        }
        
        // Validate IP format
        if (!filter_var($ip, FILTER_VALIDATE_IP)) {
            $ip = '127.0.0.1';
        }
        
        return $ip;
    }
    
    /**
     * Generate a safe filename from IP + endpoint
     */
    private function getCacheKey($endpoint) {
        $ip = $this->getClientIp();
        return md5($ip . ':' . $endpoint);
    }
    
    /**
     * Check if request is allowed (under rate limit)
     * Returns [allowed, remaining_attempts, retry_after_seconds]
     */
    public function check($endpoint) {
        $key = $this->getCacheKey($endpoint);
        $file = $this->cacheDir . $key . '.json';
        
        $now = time();
        $data = ['attempts' => [], 'blocked_until' => 0];
        
        // Read existing data
        if (file_exists($file)) {
            $content = @file_get_contents($file);
            if ($content) {
                $data = json_decode($content, true) ?: $data;
            }
        }
        
        // Check if blocked
        if ($data['blocked_until'] > $now) {
            $retryAfter = $data['blocked_until'] - $now;
            return [
                'allowed' => false,
                'remaining' => 0,
                'retry_after' => $retryAfter,
                'message' => "Too many attempts. Try again in " . ceil($retryAfter / 60) . " minutes."
            ];
        }
        
        // Clean old attempts outside the window
        $windowStart = $now - $this->windowSeconds;
        $data['attempts'] = array_filter($data['attempts'], function($timestamp) use ($windowStart) {
            return $timestamp > $windowStart;
        });
        
        // Check if over limit
        $attemptCount = count($data['attempts']);
        if ($attemptCount >= $this->maxAttempts) {
            // Block for the window duration
            $data['blocked_until'] = $now + $this->windowSeconds;
            $this->saveData($file, $data);
            
            return [
                'allowed' => false,
                'remaining' => 0,
                'retry_after' => $this->windowSeconds,
                'message' => "Too many attempts. Try again in " . ceil($this->windowSeconds / 60) . " minutes."
            ];
        }
        
        // Add this attempt
        $data['attempts'][] = $now;
        $data['blocked_until'] = 0;
        $this->saveData($file, $data);
        
        return [
            'allowed' => true,
            'remaining' => $this->maxAttempts - count($data['attempts']),
            'retry_after' => 0,
            'message' => null
        ];
    }
    
    /**
     * Record a successful action (like login) - resets attempts
     */
    public function reset($endpoint) {
        $key = $this->getCacheKey($endpoint);
        $file = $this->cacheDir . $key . '.json';
        
        if (file_exists($file)) {
            @unlink($file);
        }
    }
    
    /**
     * Save data to file
     */
    private function saveData($file, $data) {
        @file_put_contents($file, json_encode($data), LOCK_EX);
    }
    
    /**
     * Clean up old rate limit files (call periodically)
     */
    public function cleanup() {
        if (!is_dir($this->cacheDir)) return;
        
        $files = glob($this->cacheDir . '*.json');
        $expiry = time() - ($this->windowSeconds * 2);
        
        foreach ($files as $file) {
            if (filemtime($file) < $expiry) {
                @unlink($file);
            }
        }
    }
}
