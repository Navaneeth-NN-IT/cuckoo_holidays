<?php

class PackageController {
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    // GET all packages
    public function index() {
        // Check if we want only public packages
        $publicOnly = $_GET['public_only'] ?? false;
        
        $whereClause = $publicOnly ? "WHERE p.status = 'active' AND (p.package_type != 'custom' OR p.package_type IS NULL)" : "";
        
        $stmt = $this->db->prepare("
            SELECT p.id, p.package_name as title, p.slug, p.package_type as type,
                   p.source_city, p.destination, p.description,
                   CONCAT(p.duration_days, ' Days ', p.duration_nights, ' Nights') as duration,
                   p.price_per_head, p.minimum_pax, p.inclusions, p.exclusions,
                   p.highlights, p.status, p.created_at, p.updated_at,
                   COUNT(DISTINCT pm.id) as media_count
            FROM packages p
            LEFT JOIN package_media pm ON p.id = pm.package_id
            $whereClause
            GROUP BY p.id
            ORDER BY p.created_at DESC
        ");
        $stmt->execute();
        $packages = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Parse text fields to arrays and add media
        foreach($packages as &$pkg) {
            $pkg['highlights'] = $this->parseTextToArray($pkg['highlights'] ?? '');
            $pkg['inclusions'] = $this->parseTextToArray($pkg['inclusions'] ?? '');
            $pkg['exclusions'] = $this->parseTextToArray($pkg['exclusions'] ?? '');
            
            // Get media for each package
            $mediaStmt = $this->db->prepare("
                SELECT file_path as url
                FROM package_media 
                WHERE package_id = ? 
                ORDER BY display_order
                LIMIT 1
            ");
            $mediaStmt->execute([$pkg['id']]);
            $media = $mediaStmt->fetch(PDO::FETCH_ASSOC);
            $pkg['media'] = $media ? [$media['url']] : [];
        }
        
        http_response_code(200);
        echo json_encode($packages);
    }

    // GET single package
    public function show($id) {
        $stmt = $this->db->prepare("
            SELECT p.id, p.package_name as title, p.slug, p.package_type as type,
                   p.source_city, p.destination, p.description,
                   CONCAT(p.duration_days, ' Days ', p.duration_nights, ' Nights') as duration,
                   p.duration_days, p.duration_nights,
                   p.price_per_head, p.minimum_pax, p.inclusions, p.exclusions,
                   p.highlights, p.status, p.created_at, p.updated_at
            FROM packages p
            WHERE p.id = ?
        ");
        $stmt->execute([$id]);
        $package = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if(!$package) {
            http_response_code(404);
            echo json_encode(['error' => 'Package not found']);
            return;
        }
        
        // Parse text fields to arrays
        $package['highlights'] = $this->parseTextToArray($package['highlights'] ?? '');
        $package['inclusions'] = $this->parseTextToArray($package['inclusions'] ?? '');
        $package['exclusions'] = $this->parseTextToArray($package['exclusions'] ?? '');
        $package['overview'] = $package['description'] ?: ($package['highlights'][0] ?? '');
        
        // Get media
        $mediaStmt = $this->db->prepare("
            SELECT id, media_type as type, file_path as url, caption, display_order
            FROM package_media 
            WHERE package_id = ? 
            ORDER BY display_order
        ");
        $mediaStmt->execute([$id]);
        $package['media'] = $mediaStmt->fetchAll(PDO::FETCH_ASSOC);
        
        http_response_code(200);
        echo json_encode($package);
    }

    // POST create package
    public function store() {
        $data = json_decode(file_get_contents('php://input'), true);
        
        // Validate required fields
        if(empty($data['title']) || empty($data['duration']) || empty($data['price_per_head'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Missing required fields']);
            return;
        }
        
        // Parse duration (e.g., "4 Days 3 Nights")
        list($days, $nights) = $this->parseDuration($data['duration']);
        
        // Generate slug
        $slug = $this->generateSlug($data['title']);
        
        $stmt = $this->db->prepare("
            INSERT INTO packages (
                package_name, slug, package_type, destination, description,
                duration_days, duration_nights, price_per_head, 
                highlights, inclusions, exclusions, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
        
        $success = $stmt->execute([
            $data['title'],
            $slug,
            $data['type'] ?? 'domestic',
            $data['destination'] ?? '',
            $data['description'] ?? '',
            $days,
            $nights,
            $data['price_per_head'],
            $this->arrayToText($data['highlights'] ?? []),
            $this->arrayToText($data['inclusions'] ?? []),
            $this->arrayToText($data['exclusions'] ?? []),
            $data['status'] ?? 'active'
        ]);
        
        if($success) {
            $id = $this->db->lastInsertId();
            http_response_code(201);
            echo json_encode(['id' => $id, 'message' => 'Package created']);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to create package']);
        }
    }

    // PUT update package
    public function update($id) {
        $data = json_decode(file_get_contents('php://input'), true);
        
        // Parse duration
        list($days, $nights) = $this->parseDuration($data['duration'] ?? '0 Days 0 Nights');
        
        // Update slug if title changed
        $slug = $this->generateSlug($data['title']);
        
        $stmt = $this->db->prepare("
            UPDATE packages SET
                package_name = ?,
                slug = ?,
                package_type = ?,
                destination = ?,
                description = ?,
                duration_days = ?,
                duration_nights = ?,
                price_per_head = ?,
                highlights = ?,
                inclusions = ?,
                exclusions = ?,
                status = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ");
        
        $success = $stmt->execute([
            $data['title'],
            $slug,
            $data['type'] ?? 'domestic',
            $data['destination'] ?? '',
            $data['description'] ?? '',
            $days,
            $nights,
            $data['price_per_head'],
            $this->arrayToText($data['highlights'] ?? []),
            $this->arrayToText($data['inclusions'] ?? []),
            $this->arrayToText($data['exclusions'] ?? []),
            $data['status'] ?? 'active',
            $id
        ]);
        
        if($success) {
            http_response_code(200);
            echo json_encode(['id' => $id, 'message' => 'Package updated']);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to update package']);
        }
    }

    // PATCH update status only
    public function updateStatus($id) {
        $data = json_decode(file_get_contents('php://input'), true);
        
        $stmt = $this->db->prepare("
            UPDATE packages SET status = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ");
        
        $success = $stmt->execute([$data['status'], $id]);
        
        if($success) {
            http_response_code(200);
            echo json_encode(['message' => 'Status updated']);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to update status']);
        }
    }

    // DELETE package
    public function destroy($id) {
        // Check if package is used in any trips
        $checkStmt = $this->db->prepare("SELECT COUNT(*) FROM trips WHERE package_id = ?");
        $checkStmt->execute([$id]);
        if ($checkStmt->fetchColumn() > 0) {
            http_response_code(409);
            echo json_encode(['error' => 'Cannot delete package because it is assigned to one or more trips.']);
            return;
        }

        // Delete media files first
        $mediaStmt = $this->db->prepare("SELECT file_path FROM package_media WHERE package_id = ?");
        $mediaStmt->execute([$id]);
        $mediaFiles = $mediaStmt->fetchAll(PDO::FETCH_COLUMN);
        
        foreach($mediaFiles as $filePath) {
            if(file_exists($filePath)) {
                unlink($filePath);
            }
        }
        
        // Delete media records
        $delMediaStmt = $this->db->prepare("DELETE FROM package_media WHERE package_id = ?");
        $delMediaStmt->execute([$id]);
        
        // Delete package
        $stmt = $this->db->prepare("DELETE FROM packages WHERE id = ?");
        $success = $stmt->execute([$id]);
        
        if($success) {
            http_response_code(200);
            echo json_encode(['message' => 'Package deleted']);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to delete package']);
        }
    }

    // GET package media
    public function getMedia($id) {
        $stmt = $this->db->prepare("
            SELECT id, media_type as type, file_path as url, caption, display_order
            FROM package_media 
            WHERE package_id = ? 
            ORDER BY display_order
        ");
        $stmt->execute([$id]);
        $media = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        http_response_code(200);
        echo json_encode($media);
    }

    // POST upload media
    public function uploadMedia($id) {
        if(!isset($_FILES['files'])) {
            http_response_code(400);
            echo json_encode(['error' => 'No files uploaded']);
            return;
        }
        
        // Ensure uploads directory exists with proper permissions
        $uploadDir = __DIR__ . '/../../backend/public/uploads/packages/' . $id . '/';
        if(!is_dir($uploadDir)) {
            if(!mkdir($uploadDir, 0755, true)) {
                http_response_code(500);
                echo json_encode(['error' => 'Failed to create upload directory: ' . $uploadDir]);
                return;
            }
        }
        
        // Check if directory is writable
        if(!is_writable($uploadDir)) {
            http_response_code(500);
            echo json_encode(['error' => 'Upload directory is not writable: ' . $uploadDir]);
            return;
        }
        
        $files = $_FILES['files'];
        $uploaded = [];
        
        // Get current max display order
        $orderStmt = $this->db->prepare("
            SELECT COALESCE(MAX(display_order), -1) as max_order 
            FROM package_media 
            WHERE package_id = ?
        ");
        $orderStmt->execute([$id]);
        $maxOrder = $orderStmt->fetchColumn();
        
        // Handle both single and multiple file uploads
        $tmpNames = is_array($files['tmp_name']) ? $files['tmp_name'] : [$files['tmp_name']];
        $names = is_array($files['name']) ? $files['name'] : [$files['name']];
        $types = is_array($files['type']) ? $files['type'] : [$files['type']];
        $errors = is_array($files['error']) ? $files['error'] : [$files['error']];
        
        foreach($tmpNames as $key => $tmpName) {
            if($errors[$key] !== UPLOAD_ERR_OK) {
                error_log('Upload error for file ' . $key . ': ' . $errors[$key]);
                continue;
            }
            
            // Generate safe filename
            $ext = strtolower(pathinfo($names[$key], PATHINFO_EXTENSION));
            $allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'mp4', 'mov', 'avi', 'wmv', 'flv', 'webm'];
            
            if (!in_array($ext, $allowedExtensions)) {
                error_log('File type not allowed: ' . $names[$key]);
                continue;
            }

            $fileName = time() . '_' . uniqid() . '.' . $ext;
            $filePath = $uploadDir . $fileName;
            
            if(move_uploaded_file($tmpName, $filePath)) {
                // Store relative path from public folder
                $relativePath = '/uploads/packages/' . $id . '/' . $fileName;
                $type = strpos($types[$key], 'video') !== false ? 'video' : 'image';
                
                $stmt = $this->db->prepare("
                    INSERT INTO package_media (package_id, media_type, file_path, display_order)
                    VALUES (?, ?, ?, ?)
                ");
                // Store relative path in database, not full file path
                $success = $stmt->execute([$id, $type, $relativePath, ++$maxOrder]);
                
                if($success) {
                    $uploaded[] = [
                        'id' => $this->db->lastInsertId(),
                        'url' => $relativePath,
                        'type' => $type
                    ];
                }
            } else {
                error_log('Failed to move uploaded file: ' . $tmpName . ' to ' . $filePath);
            }
        }
        
        http_response_code(201);
        echo json_encode(['uploaded' => count($uploaded), 'files' => $uploaded]);
    }

    // DELETE media
    public function deleteMedia($packageId, $mediaId) {
        $stmt = $this->db->prepare("
            SELECT file_path FROM package_media 
            WHERE id = ? AND package_id = ?
        ");
        $stmt->execute([$mediaId, $packageId]);
        $filePath = $stmt->fetchColumn();
        
        if($filePath && file_exists($filePath)) {
            unlink($filePath);
        }
        
        $delStmt = $this->db->prepare("
            DELETE FROM package_media 
            WHERE id = ? AND package_id = ?
        ");
        $success = $delStmt->execute([$mediaId, $packageId]);
        
        if($success) {
            http_response_code(200);
            echo json_encode(['message' => 'Media deleted']);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to delete media']);
        }
    }

    // PUT reorder media
    public function reorderMedia($id) {
        $data = json_decode(file_get_contents('php://input'), true);
        
        if(!isset($data['order']) || !is_array($data['order'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid order data']);
            return;
        }
        
        $stmt = $this->db->prepare("
            UPDATE package_media 
            SET display_order = ? 
            WHERE id = ? AND package_id = ?
        ");
        
        foreach($data['order'] as $item) {
            $stmt->execute([
                $item['display_order'],
                $item['id'],
                $id
            ]);
        }
        
        http_response_code(200);
        echo json_encode(['message' => 'Order updated']);
    }
    
    // Helper: Parse duration string to days and nights
    private function parseDuration($duration) {
        $days = 0;
        $nights = 0;
        if(preg_match('/(\d+)\s*days?/i', $duration, $matches)) {
            $days = (int)$matches[1];
        }
        if(preg_match('/(\d+)\s*nights?/i', $duration, $matches)) {
            $nights = (int)$matches[1];
        }
        return [$days, $nights];
    }
    
    // Helper: Generate slug from title
    private function generateSlug($title) {
        $slug = strtolower(trim($title));
        $slug = preg_replace('/[^a-z0-9]+/', '-', $slug);
        $slug = trim($slug, '-');
        // Add timestamp to ensure uniqueness
        return $slug . '-' . time();
    }
    
    // Helper: Convert array to newline-separated text
    private function arrayToText($array) {
        if(!is_array($array)) return '';
        return implode("\n", array_filter($array));
    }
    
    // Helper: Parse text to array (split by newlines)
    private function parseTextToArray($text) {
        if(empty($text)) return [];
        $lines = explode("\n", $text);
        return array_values(array_filter(array_map('trim', $lines)));
    }
}
