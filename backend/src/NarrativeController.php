<?php

class NarrativeController {
    private $db;

    public function __construct($db = null) {
        $this->db = $db ?? Database::getConnection();
    }

    public function index() {
        $stmt = $this->db->query("SELECT * FROM narrative_sections ORDER BY id ASC");
        $sections = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        http_response_code(200);
        echo json_encode(['success' => true, 'data' => $sections]);
    }

    public function update($id) {
        // Check if section exists
        $stmt = $this->db->prepare("SELECT * FROM narrative_sections WHERE id = ?");
        $stmt->execute([$id]);
        $section = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$section) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Section not found']);
            return;
        }

        $title = $_POST['title'] ?? $section['title'];
        $description = $_POST['description'] ?? $section['description'];
        $desktopOpacity = $_POST['desktop_opacity'] ?? ($section['desktop_opacity'] ?? 80);
        $mobileOpacity = $_POST['mobile_opacity'] ?? ($section['mobile_opacity'] ?? 60);
        $desktopImage = $section['desktop_image'];
        $mobileImage = $section['mobile_image'];

        // Handle Desktop Image Upload
        if (isset($_FILES['desktop_image']) && $_FILES['desktop_image']['error'] === UPLOAD_ERR_OK) {
            $desktopImage = $this->uploadImage($_FILES['desktop_image'], 'desktop_' . $id);
        }

        // Handle Mobile Image Upload
        if (isset($_FILES['mobile_image']) && $_FILES['mobile_image']['error'] === UPLOAD_ERR_OK) {
            $mobileImage = $this->uploadImage($_FILES['mobile_image'], 'mobile_' . $id);
        }

        $updateStmt = $this->db->prepare("
            UPDATE narrative_sections 
            SET title = ?, description = ?, desktop_image = ?, mobile_image = ?, desktop_opacity = ?, mobile_opacity = ?
            WHERE id = ?
        ");

        if ($updateStmt->execute([$title, $description, $desktopImage, $mobileImage, $desktopOpacity, $mobileOpacity, $id])) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Section updated successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to update section']);
        }
    }

    private function uploadImage($file, $prefix) {
        $targetDir = __DIR__ . '/../public/uploads/narrative/';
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
            return '/backend/public/uploads/narrative/' . $filename;
        }
        
        throw new Exception('Failed to upload file');
    }
}
