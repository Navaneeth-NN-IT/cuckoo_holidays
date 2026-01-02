<?php
require_once __DIR__ . '/Database.php';

class ContactController {
    private $db;
    public function __construct(){
        $this->db = Database::getConnection();
    }

    public function create($data){
        // Sanitize inputs to prevent XSS
        $name = htmlspecialchars(trim($data['name'] ?? ''), ENT_QUOTES, 'UTF-8');
        $phone = preg_replace('/[^0-9+\-\s]/', '', trim($data['phone'] ?? ''));
        $destination = htmlspecialchars(trim($data['destination'] ?? ''), ENT_QUOTES, 'UTF-8');
        $date = trim($data['date'] ?? null);
        
        // Input length validation
        if (strlen($name) > 100 || strlen($destination) > 200) {
            return ['code'=>422, 'error' => 'Input too long'];
        }

        if(!$name || !$phone){
            return ['code'=>422, 'error' => 'Name and phone are required'];
        }
        
        // Validate phone format (10-15 digits)
        $phoneDigits = preg_replace('/[^0-9]/', '', $phone);
        if (strlen($phoneDigits) < 10 || strlen($phoneDigits) > 15) {
            return ['code'=>422, 'error' => 'Invalid phone number'];
        }

        try{
            $stmt = $this->db->prepare('INSERT INTO contacts (name, phone, destination, travel_date, created_at) VALUES (?, ?, ?, ?, NOW())');
            $stmt->execute([$name, $phone, $destination, $date]);
            return ['code'=>200, 'message'=>'Saved'];
        }catch(Exception $e){
            return ['code'=>500, 'error'=>'Unable to save'];
        }
    }
    
    /**
     * Store method - called from router, wraps create() with JSON input handling
     */
    public function store() {
        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $result = $this->create($data);
        
        http_response_code($result['code']);
        echo json_encode([
            'success' => $result['code'] === 200,
            'message' => $result['message'] ?? null,
            'error' => $result['error'] ?? null
        ]);
    }
    
    /**
     * Get all contacts (for admin)
     */
    public function index() {
        try {
            $stmt = $this->db->prepare('SELECT * FROM contacts ORDER BY created_at DESC');
            $stmt->execute();
            $contacts = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $contacts]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to fetch contacts']);
        }
    }
    
    /**
     * Update contact status
     */
    public function updateStatus($id) {
        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $status = $data['status'] ?? null;
        
        if (!in_array($status, ['new', 'contacted', 'converted', 'closed'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Invalid status']);
            return;
        }
        
        try {
            $stmt = $this->db->prepare('UPDATE contacts SET status = ? WHERE id = ?');
            $stmt->execute([$status, $id]);
            
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Status updated']);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update status']);
        }
    }
    
    /**
     * Delete contact
     */
    public function delete($id) {
        try {
            $stmt = $this->db->prepare('DELETE FROM contacts WHERE id = ?');
            $stmt->execute([$id]);
            
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Contact deleted']);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to delete contact']);
        }
    }
}
