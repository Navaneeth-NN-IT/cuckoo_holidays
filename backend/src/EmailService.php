<?php

require_once __DIR__ . '/SMTPMailer.php';

class EmailService {
    private $db;
    
    // SMTP Configuration - loaded from environment variables
    private $smtpUser;
    private $smtpPass;
    private $fromName = 'Cuckoo Holidays';

    public function __construct($db) {
        $this->db = $db;
        
        // Load SMTP credentials from environment
        $this->smtpUser = getenv('SMTP_USER') ?: 'bookings@cuckooholidays.in';
        $this->smtpPass = getenv('SMTP_PASS') ?: '';
        
        if (empty($this->smtpPass) && getenv('APP_ENV') === 'production') {
            error_log('WARNING: SMTP_PASS environment variable not set in production');
        }
    }

    public function sendTripWelcomeEmail($user, $trip) {
        $subject = "Welcome to " . $trip['trip_name'] . "!";
        
        // Load template
        $templatePath = __DIR__ . '/../templates/emails/trip_welcome.html';
        if (!file_exists($templatePath)) {
            error_log("Email template not found: $templatePath");
            return false;
        }
        
        $template = file_get_contents($templatePath);
        
        // Prepare logo (CID)
        $logoPath = __DIR__ . '/../../images/logo.png';
        $logoCid = 'logo_cuckoo_holidays';
        $attachments = [];
        
        if (file_exists($logoPath)) {
            $attachments[$logoCid] = $logoPath;
        }

        // Prepare placeholders
        // Determine dashboard link based on environment
        $frontendUrl = getenv('FRONTEND_URL');
        if ($frontendUrl) {
            $dashboardLink = rtrim($frontendUrl, '/') . '/my-trips';
        } elseif (isset($_SERVER['HTTP_HOST']) && strpos($_SERVER['HTTP_HOST'], 'localhost') === false) {
            $protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? "https" : "http";
            $dashboardLink = "$protocol://" . $_SERVER['HTTP_HOST'] . "/my-trips";
        } else {
            // Development fallback
            $dashboardLink = 'http://localhost:5173/my-trips';
        }

        $placeholders = [
            '{{user_name}}' => $user['name'],
            '{{trip_title}}' => $trip['trip_name'],
            '{{trip_code}}' => $trip['trip_code'],
            '{{trip_start_date}}' => $trip['start_date'],
            '{{trip_end_date}}' => $trip['end_date'],
            '{{dashboard_link}}' => $dashboardLink,
            '{{year}}' => date('Y'),
            '{{logo_src}}' => 'cid:' . $logoCid
        ];

        $body = $this->replacePlaceholders($template, $placeholders);
        
        return $this->sendEmail($user['email'], $subject, $body, $attachments);
    }

    public function sendTripStatusUpdate($trip, $participants, $status) {
        $subject = "Trip Status Update: " . $trip['title'];
        
        // Load template
        $templatePath = __DIR__ . '/../templates/emails/status_update.html';
        if (!file_exists($templatePath)) {
            error_log("Email template not found: $templatePath");
            return false;
        }
        
        $template = file_get_contents($templatePath);
        
        // Prepare logo (CID)
        $logoPath = __DIR__ . '/../../images/logo.png';
        $logoCid = 'logo_cuckoo_holidays';
        $attachments = [];
        
        if (file_exists($logoPath)) {
            $attachments[$logoCid] = $logoPath;
        }

        // Prepare common placeholders
        $placeholders = [
            '{{trip_title}}' => $trip['title'],
            '{{trip_status}}' => ucfirst($status),
            '{{trip_start_date}}' => $trip['start_date'],
            '{{trip_end_date}}' => $trip['end_date'],
            '{{year}}' => date('Y'),
            '{{primary_color}}' => '#fc0b05',
            '{{logo_src}}' => 'cid:' . $logoCid
        ];

        // Special content based on status
        switch ($status) {
            case 'scheduled':
                $placeholders['{{message_title}}'] = "Trip Status: Scheduled";
                $placeholders['{{message_body}}'] = "We’re happy to let you know that your trip with Cuckoo Holidays has been successfully scheduled 🎉. Our team is now working on the arrangements to ensure you have a smooth and memorable experience. You will receive further updates as your trip date approaches.";
                $placeholders['{{itinerary_section}}'] = "";
                break;

            case 'ongoing':
                $placeholders['{{message_title}}'] = "Trip Status: Ongoing";
                $placeholders['{{message_body}}'] = "Your trip has officially started! 🚗💨 We hope you’re having a fantastic time. If you need any assistance during your journey, our support team is just a message away. Enjoy every moment!";
                // Build itinerary summary
                $itineraryHtml = $this->buildItineraryHtml($trip['id']);
                $placeholders['{{itinerary_section}}'] = $itineraryHtml;
                break;

            case 'completed':
                $placeholders['{{message_title}}'] = "Trip Status: Completed";
                $placeholders['{{message_body}}'] = "Welcome back! 🏡 We hope you had an amazing journey filled with great memories. Thank you for choosing Cuckoo Holidays for your adventure. We’d love to hear about your experience!";
                $placeholders['{{itinerary_section}}'] = "";
                break;

            case 'cancelled':
                $placeholders['{{message_title}}'] = "Trip Status: Cancelled";
                $placeholders['{{message_body}}'] = "We’re sorry to inform you that this trip has been cancelled. If you have any questions regarding refunds or rescheduling, please reach out to our support team. We hope to serve you in the future.";
                $placeholders['{{itinerary_section}}'] = "";
                break;

            default:
                $placeholders['{{message_title}}'] = "Status Update";
                $placeholders['{{message_body}}'] = "The status of your trip has been updated to <strong>" . ucfirst($status) . "</strong>.";
                $placeholders['{{itinerary_section}}'] = "";
                break;
        }

        // Send to each participant
        $results = ['sent' => 0, 'failed' => 0, 'errors' => []];
        foreach ($participants as $participant) {
            if (empty($participant['email'])) continue;

            $userPlaceholders = array_merge($placeholders, [
                '{{user_name}}' => $participant['name'] ?? 'Traveler'
            ]);

            $body = $this->replacePlaceholders($template, $userPlaceholders);
            $result = $this->sendEmail($participant['email'], $subject, $body, $attachments);
            
            if ($result === true) {
                $results['sent']++;
            } else {
                $results['failed']++;
                $results['errors'][] = "Failed to send to {$participant['email']}: " . $result;
            }
        }
        return $results;
    }

    private function buildItineraryHtml($tripId) {
        // Fetch itinerary
        $stmt = $this->db->prepare("SELECT * FROM itinerary_places WHERE trip_id = ? ORDER BY day_number ASC");
        $stmt->execute([$tripId]);
        $places = $stmt->fetchAll(PDO::FETCH_ASSOC);

        if (empty($places)) return "";

        $html = '<div class="itinerary-section" style="margin-top: 35px; padding-top: 25px; border-top: 1px solid rgba(255,255,255,0.08);">';
        $html .= '<h3 class="itinerary-title" style="font-family: \'Playfair Display\', Georgia, serif; font-size: 20px; color: #ffffff; margin-bottom: 20px;">🗺️ Your Trip Itinerary</h3>';
        
        foreach ($places as $place) {
            $html .= '<div class="itinerary-item" style="display: table; width: 100%; background: rgba(255,255,255,0.02); border-radius: 8px; margin-bottom: 8px; overflow: hidden;">';
            $html .= '<div class="itinerary-day" style="display: table-cell; width: 80px; background: rgba(252, 11, 5, 0.1); padding: 15px 12px; text-align: center; vertical-align: middle; border-right: 2px solid #fc0b05;">';
            $html .= '<span class="itinerary-day-number" style="font-size: 12px; color: #fc0b05; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Day ' . $place['day_number'] . '</span>';
            $html .= '</div>';
            $html .= '<div class="itinerary-place" style="display: table-cell; padding: 15px 20px; vertical-align: middle; color: #e0e0e0; font-size: 14px;">' . htmlspecialchars($place['place_name']) . '</div>';
            $html .= '</div>';
        }
        
        $html .= '</div>';
        return $html;
    }

    private function replacePlaceholders($template, $placeholders) {
        return str_replace(array_keys($placeholders), array_values($placeholders), $template);
    }

    private function sendEmail($to, $subject, $body, $attachments = []) {
        // Use SMTP Mailer for Hostinger
        $mailer = new SMTPMailer($this->smtpUser, $this->smtpPass);
        if ($mailer->send($to, $subject, $body, $this->fromName, $this->smtpUser, $attachments)) {
            return true;
        } else {
            return $mailer->lastError;
        }
    }
}
