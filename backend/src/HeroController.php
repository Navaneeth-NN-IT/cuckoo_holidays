<?php

class HeroController {
    private $db;

    public function __construct($db = null) {
        $this->db = $db ?? Database::getConnection();
    }

    public function index() {
        $stmt = $this->db->query("SELECT * FROM hero_sections LIMIT 1");
        $section = $stmt->fetch(PDO::FETCH_ASSOC);
        
        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $section]);
    }

    public function update() {
        // Check if section exists
        $stmt = $this->db->query("SELECT * FROM hero_sections LIMIT 1");
        $section = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$section) {
            // Should not happen if migration ran, but handle just in case
            $this->db->exec("INSERT INTO hero_sections (title, subtitle, desktop_image, mobile_image) VALUES ('', '', '', '')");
            $section = ['id' => $this->db->lastInsertId(), 'title' => '', 'subtitle' => '', 'desktop_image' => '', 'mobile_image' => ''];
        }

        $id = $section['id'];
        $title = $_POST['title'] ?? $section['title'];
        $subtitle = $_POST['subtitle'] ?? $section['subtitle'];
        $desktopOpacity = $_POST['desktop_opacity'] ?? ($section['desktop_opacity'] ?? 100);
        $mobileOpacity = $_POST['mobile_opacity'] ?? ($section['mobile_opacity'] ?? 100);
        $desktopImage = $section['desktop_image'];
        $mobileImage = $section['mobile_image'];

        // Handle Desktop Image Upload
        if (isset($_FILES['desktop_image']) && $_FILES['desktop_image']['error'] === UPLOAD_ERR_OK) {
            $desktopImage = $this->uploadImage($_FILES['desktop_image'], 'hero_desktop');
        }

        // Handle Mobile Image Upload
        if (isset($_FILES['mobile_image']) && $_FILES['mobile_image']['error'] === UPLOAD_ERR_OK) {
            $mobileImage = $this->uploadImage($_FILES['mobile_image'], 'hero_mobile');
        }

        $updateStmt = $this->db->prepare("
            UPDATE hero_sections 
            SET title = ?, subtitle = ?, desktop_image = ?, mobile_image = ?, desktop_opacity = ?, mobile_opacity = ?
            WHERE id = ?
        ");

        if ($updateStmt->execute([$title, $subtitle, $desktopImage, $mobileImage, $desktopOpacity, $mobileOpacity, $id])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Hero section updated successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update hero section']);
        }
    }

    private function uploadImage($file, $prefix) {
        $targetDir = __DIR__ . '/../public/uploads/hero/';
        if (!file_exists($targetDir)) {
            mkdir($targetDir, 0777, true);
        }

        $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        $allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
        
        if (!in_array($extension, $allowedExtensions)) {
            throw new Exception('Invalid file type. Only images are allowed.');
        }

        $filename = $prefix . '_' . time() . '.' . $extension;
        $targetFile = $targetDir . $filename;

        if (move_uploaded_file($file['tmp_name'], $targetFile)) {
            // Return relative path for frontend
            return '/backend/public/uploads/hero/' . $filename;
        }
        
        throw new Exception('Failed to upload file');
    }
}
