<?php

class SMTPMailer {
    private $host = 'smtp.hostinger.com';
    private $port = 465;
    private $username;
    private $password;
    private $debug = false;
    public $lastError = '';

    public function __construct($username, $password) {
        $this->username = $username;
        $this->password = $password;
    }

    public function send($to, $subject, $body, $fromName, $fromEmail, $attachments = []) {
        $this->lastError = '';
        try {
            $socket = stream_socket_client("ssl://{$this->host}:{$this->port}", $errno, $errstr, 30);
            if (!$socket) {
                $this->lastError = "SMTP Connection failed: $errstr ($errno)";
                error_log($this->lastError);
                return false;
            }

            $this->read($socket); // Server banner

            if (!$this->check($socket, "EHLO " . gethostname(), 250)) return false;
            if (!$this->check($socket, "AUTH LOGIN", 334)) return false;
            if (!$this->check($socket, base64_encode($this->username), 334)) return false;
            if (!$this->check($socket, base64_encode($this->password), 235)) return false;

            if (!$this->check($socket, "MAIL FROM: <{$this->username}>", 250)) return false;
            if (!$this->check($socket, "RCPT TO: <$to>", 250)) return false;
            if (!$this->check($socket, "DATA", 354)) return false;

            $boundary = "----=_NextPart_" . md5(time());
            
            $headers = "MIME-Version: 1.0\r\n";
            $headers .= "Date: " . date('r') . "\r\n";
            $headers .= "From: $fromName <{$this->username}>\r\n";
            $headers .= "Reply-To: $fromEmail\r\n";
            $headers .= "To: $to\r\n";
            $headers .= "Subject: $subject\r\n";
            $headers .= "Message-ID: <" . md5(uniqid(time())) . "@" . $_SERVER['SERVER_NAME'] . ">\r\n";
            $headers .= "X-Mailer: PHP/CuckooSMTP\r\n";
            $headers .= "Content-Type: multipart/related; boundary=\"$boundary\"\r\n";

            // Start Multipart Body
            $message = "--$boundary\r\n";
            $message .= "Content-Type: text/html; charset=UTF-8\r\n";
            $message .= "Content-Transfer-Encoding: base64\r\n\r\n";
            $message .= chunk_split(base64_encode($body)) . "\r\n";

            // Attachments (Inline Images)
            foreach ($attachments as $cid => $filePath) {
                if (file_exists($filePath)) {
                    $fileName = basename($filePath);
                    $fileData = file_get_contents($filePath);
                    $base64Data = chunk_split(base64_encode($fileData));
                    
                    $message .= "--$boundary\r\n";
                    $message .= "Content-Type: image/png; name=\"$fileName\"\r\n";
                    $message .= "Content-Transfer-Encoding: base64\r\n";
                    $message .= "Content-ID: <$cid>\r\n";
                    $message .= "Content-Disposition: inline; filename=\"$fileName\"\r\n\r\n";
                    $message .= $base64Data . "\r\n";
                }
            }

            $message .= "--$boundary--\r\n";

            fwrite($socket, $headers . "\r\n" . $message . "\r\n.\r\n");
            $this->read($socket); // Expect 250 OK

            fwrite($socket, "QUIT\r\n");
            fclose($socket);
            return true;
        } catch (Exception $e) {
            $this->lastError = "SMTP Error: " . $e->getMessage();
            error_log($this->lastError);
            return false;
        }
    }

    private function check($socket, $cmd, $expectedCode) {
        fwrite($socket, $cmd . "\r\n");
        $response = $this->read($socket);
        $code = (int)substr($response, 0, 3);
        if ($code !== $expectedCode) {
            $this->lastError = "SMTP Error [$cmd]: Got $code, expected $expectedCode. Response: $response";
            error_log($this->lastError);
            return false;
        }
        return true;
    }

    private function read($socket) {
        $response = '';
        while ($str = fgets($socket, 515)) {
            $response .= $str;
            if (substr($str, 3, 1) == ' ') break;
        }
        return $response;
    }
}
