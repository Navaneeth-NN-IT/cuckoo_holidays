<?php

class MediaController {
    private $db;

    public function __construct() {
        $this->db = Database::getConnection();
    }

    private function isTripParticipant($tripId, $userId) {
        $stmt = $this->db->prepare("SELECT 1 FROM trip_participants WHERE trip_id = ? AND user_id = ?");
        $stmt->execute([$tripId, $userId]);
        return $stmt->fetchColumn() !== false;
    }

    public function upload($tripId = null, $user = null) {
        // Increase limits for large uploads
        ini_set('memory_limit', '512M');
        ini_set('max_execution_time', 300); // 5 minutes

        try {
            if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
                throw new Exception('Method not allowed', 405);
            }

            // Check if the POST request is empty
            if (empty($_FILES) && empty($_POST) && isset($_SERVER['CONTENT_LENGTH']) && $_SERVER['CONTENT_LENGTH'] > 0) {
                $maxPostSize = ini_get('post_max_size');
                throw new Exception("Total upload size too large. Exceeds server limit of $maxPostSize.", 400);
            }

            $tripId = $tripId ?? $_POST['trip_id'] ?? null;
            $isGeneral = ($tripId === 'general');

            if (!$tripId && !$isGeneral) {
                throw new Exception('Trip ID required', 400);
            }

            // Use authenticated user ID if provided, otherwise fallback to POST (for admin/legacy)
            $userId = ($user && isset($user->id)) ? $user->id : ($_POST['user_id'] ?? null);
            
            // User ID is only strictly required for trip media, not general gallery
            if (!$isGeneral && ($userId === null || $userId === '')) {
                throw new Exception('User ID required', 400);
            }
            if ($userId == 0) $userId = 1;

            // Permission check
            if ($user && isset($user->role) && $user->role !== 'admin' && !$isGeneral) {
                if (!$this->isTripParticipant($tripId, $userId)) {
                    throw new Exception('You must be a participant to upload media to this trip', 403);
                }
            }

            $files = [];
            $errors = [];
            if (isset($_FILES['files'])) {
                foreach ($_FILES['files']['name'] as $i => $name) {
                    if ($_FILES['files']['error'][$i] === UPLOAD_ERR_OK) {
                        $files[] = [
                            'name' => $name,
                            'type' => $_FILES['files']['type'][$i],
                            'tmp_name' => $_FILES['files']['tmp_name'][$i],
                            'error' => $_FILES['files']['error'][$i],
                            'size' => $_FILES['files']['size'][$i],
                        ];
                    } else {
                        $errors[] = "File $name failed with error code " . $_FILES['files']['error'][$i];
                    }
                }
            } elseif (isset($_FILES['file'])) {
                if ($_FILES['file']['error'] === UPLOAD_ERR_OK) {
                    $files[] = $_FILES['file'];
                } else {
                    $errors[] = "File failed with error code " . $_FILES['file']['error'];
                }
            }

            if (empty($files)) {
                $errorMsg = !empty($errors) ? implode(', ', $errors) : 'No valid files uploaded';
                throw new Exception($errorMsg, 400);
            }

            $uploadedMedia = [];
            $targetDir = __DIR__ . '/../public/uploads/trip_media/';
            if (!file_exists($targetDir)) {
                if (!mkdir($targetDir, 0777, true)) {
                    throw new Exception('Server configuration error: Cannot create upload directory', 500);
                }
            }

            // Define allowed MIME types for security
            $allowedMimeTypes = [
                'image/jpeg', 'image/png', 'image/gif', 'image/webp',
                'video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/x-ms-wmv', 
                'video/x-flv', 'video/webm', 'video/avi'
            ];
            
            // File size limits (in bytes)
            $maxImageSize = 10 * 1024 * 1024; // 10MB for images
            $maxVideoSize = 50 * 1024 * 1024; // 50MB for videos

            foreach ($files as $file) {
                $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
                $allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'mp4', 'mov', 'avi', 'wmv', 'flv', 'webm'];
                
                if (!in_array($ext, $allowedExtensions)) {
                    throw new Exception("File type not allowed: " . $file['name'] . ". Allowed types: " . implode(', ', $allowedExtensions), 400);
                }
                
                // Verify actual MIME type (security: prevent renamed malicious files)
                $finfo = new finfo(FILEINFO_MIME_TYPE);
                $actualMimeType = $finfo->file($file['tmp_name']);
                if (!in_array($actualMimeType, $allowedMimeTypes)) {
                    throw new Exception("Invalid file content type detected for: " . $file['name'], 400);
                }
                
                // Check file size based on type
                $isVideo = in_array($ext, ['mp4', 'mov', 'avi', 'wmv', 'flv', 'webm']);
                $maxSize = $isVideo ? $maxVideoSize : $maxImageSize;
                if ($file['size'] > $maxSize) {
                    $maxSizeMB = $maxSize / (1024 * 1024);
                    throw new Exception("File too large: " . $file['name'] . ". Maximum size: {$maxSizeMB}MB", 400);
                }

                $fileName = time() . '_' . uniqid() . '_' . basename($file['name']);
                
                // Determine file type
                $fileType = 'image';
                $mimeType = '';
                if (function_exists('mime_content_type')) {
                    $mimeType = mime_content_type($file['tmp_name']);
                    $fileType = strpos($mimeType, 'video') !== false ? 'video' : 'image';
                    // Fallback for quicktime/mov if mime type detection is tricky
                    if ($fileType === 'image') {
                        $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
                        if (in_array($ext, ['mp4', 'mov', 'avi', 'wmv', 'flv', 'webm'])) {
                            $fileType = 'video';
                        }
                    }
                } else {
                    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
                    if (in_array($ext, ['mp4', 'mov', 'avi', 'wmv', 'flv', 'webm'])) {
                        $fileType = 'video';
                    }
                }
                

                $uploadSuccess = false;
                $targetPath = $targetDir . $fileName;
                $publicPath = '/uploads/trip_media/' . $fileName;
                $isPublic = $_POST['is_public'] ?? 0;

                if ($fileType === 'image') {
                    // Try to convert to WebP
                    $source = $file['tmp_name'];
                    $image = null;
                    
                    $info = @getimagesize($source);
                    if ($info) {
                        $mime = $info['mime'];
                        switch ($mime) {
                            case 'image/jpeg':
                            case 'image/jpg':
                                if (function_exists('imagecreatefromjpeg')) $image = @imagecreatefromjpeg($source);
                                break;
                            case 'image/png':
                                if (function_exists('imagecreatefrompng')) {
                                    $image = @imagecreatefrompng($source);
                                    if ($image) {
                                        imagepalettetotruecolor($image);
                                        imagealphablending($image, true);
                                        imagesavealpha($image, true);
                                    }
                                }
                                break;
                            case 'image/gif':
                                if (function_exists('imagecreatefromgif')) $image = @imagecreatefromgif($source);
                                break;
                            case 'image/webp':
                                if (function_exists('imagecreatefromwebp')) $image = @imagecreatefromwebp($source);
                                break;
                        }
                    }

                    if ($image && function_exists('imagewebp')) {
                        $fileName = pathinfo($fileName, PATHINFO_FILENAME) . '.webp';
                        $targetPath = $targetDir . $fileName;
                        $publicPath = '/uploads/trip_media/' . $fileName;

                        // Use quality 100 for max quality
                        if (@imagewebp($image, $targetPath, 100)) {
                            $uploadSuccess = true;
                            imagedestroy($image);
                        }
                    }
                    
                    if (!$uploadSuccess) {
                        // Revert filename if conversion failed
                        $fileName = time() . '_' . uniqid() . '_' . basename($file['name']);
                        $targetPath = $targetDir . $fileName;
                        $publicPath = '/uploads/trip_media/' . $fileName;
                        $uploadSuccess = move_uploaded_file($file['tmp_name'], $targetPath);
                    }
                } else {
                    // Video handling - No compression as requested
                    $uploadSuccess = move_uploaded_file($file['tmp_name'], $targetPath);
                }

                if ($uploadSuccess) {
                    try {
                        if ($isGeneral) {
                            $stmt = $this->db->prepare("
                                INSERT INTO general_gallery (file_name, file_type, title, description)
                                VALUES (?, ?, ?, ?)
                            ");
                            
                            if ($stmt->execute([$publicPath, $fileType, $_POST['title'] ?? null, $_POST['description'] ?? null])) {
                                $uploadedMedia[] = [
                                    'id' => $this->db->lastInsertId(),
                                    'file_path' => $publicPath,
                                    'file_type' => $fileType,
                                    'is_general' => true
                                ];
                            }
                        } else {
                            $stmt = $this->db->prepare("
                                INSERT INTO trip_media (trip_id, user_id, file_path, file_type, is_public)
                                VALUES (?, ?, ?, ?, ?)
                            ");
                            
                            if ($stmt->execute([$tripId, $userId, $publicPath, $fileType, $isPublic])) {
                                $uploadedMedia[] = [
                                    'id' => $this->db->lastInsertId(),
                                    'file_path' => $publicPath,
                                    'file_type' => $fileType,
                                    'trip_id' => $tripId
                                ];
                            }
                        }
                    } catch (Exception $e) {
                        error_log("DB Insert Error: " . $e->getMessage());
                        $errors[] = "Database error for file {$file['name']}";
                    }
                } else {
                    $errors[] = "Failed to move uploaded file {$file['name']}";
                    error_log("Failed to move uploaded file: {$file['tmp_name']} to $targetPath");
                }
            }

            if (empty($uploadedMedia)) {
                $errorMsg = !empty($errors) ? implode(', ', $errors) : 'Failed to upload any files';
                throw new Exception($errorMsg, 500);
            }

            // If some files failed but others succeeded, we still return success but maybe with warnings
            // For now, just return success for the ones that worked
            echo json_encode(['success' => true, 'data' => $uploadedMedia, 'errors' => $errors]);

        } catch (Throwable $e) {
            error_log("Upload Error: " . $e->getMessage() . "\n" . $e->getTraceAsString());
            http_response_code($e->getCode() ?: 500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }

    public function getByTrip($tripId) {
        $stmt = $this->db->prepare("
            SELECT m.*, u.name as user_name 
            FROM trip_media m
            LEFT JOIN users u ON m.user_id = u.id
            WHERE m.trip_id = ?
            ORDER BY m.created_at DESC
        ");
        $stmt->execute([$tripId]);
        $media = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode(['success' => true, 'data' => $media]);
    }

    public function getAllPublicMedia() {
        // Fetch trip media
        $stmt = $this->db->prepare("
            SELECT m.id, m.file_path, m.file_type, m.created_at, 'trip' as source, t.trip_name, m.trip_id, NULL as caption, m.display_order
            FROM trip_media m
            LEFT JOIN trips t ON m.trip_id = t.id
            WHERE m.is_public = 1
        ");
        $stmt->execute();
        $tripMedia = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Fetch general gallery
        $stmt = $this->db->prepare("
            SELECT id, file_name as file_path, file_type, created_at, 'general' as source, title as trip_name, NULL as trip_id, description as caption, display_order
            FROM general_gallery
        ");
        $stmt->execute();
        $generalMedia = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $allMedia = array_merge($tripMedia, $generalMedia);
        
        // Sort by display_order ASC, then created_at DESC
        usort($allMedia, function($a, $b) {
            if ($a['display_order'] != $b['display_order']) {
                return $a['display_order'] - $b['display_order'];
            }
            return strtotime($b['created_at']) - strtotime($a['created_at']);
        });

        echo json_encode(['success' => true, 'data' => $allMedia]);
    }

    public function updateOrder() {
        $data = json_decode(file_get_contents('php://input'), true);
        if (!isset($data['items']) || !is_array($data['items'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Invalid data']);
            return;
        }

        $this->db->beginTransaction();
        try {
            foreach ($data['items'] as $index => $item) {
                if ($item['source'] === 'general') {
                    $stmt = $this->db->prepare("UPDATE general_gallery SET display_order = ? WHERE id = ?");
                    $stmt->execute([$index, $item['id']]);
                } else {
                    $stmt = $this->db->prepare("UPDATE trip_media SET display_order = ? WHERE id = ?");
                    $stmt->execute([$index, $item['id']]);
                }
            }
            $this->db->commit();
            echo json_encode(['success' => true]);
        } catch (Exception $e) {
            $this->db->rollBack();
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }

    private function isTripLeader($tripId, $userId) {
        $stmt = $this->db->prepare("SELECT role_in_trip FROM trip_participants WHERE trip_id = ? AND user_id = ?");
        $stmt->execute([$tripId, $userId]);
        $role = $stmt->fetchColumn();
        return $role === 'leader';
    }

    public function toggleVisibility($mediaId, $user = null) {
        $data = json_decode(file_get_contents('php://input'), true);
        $isPublic = $data['is_public'] ?? 0;

        // Permission check
        if ($user && $user->role !== 'admin') {
            // Get trip_id for this media
            $stmt = $this->db->prepare("SELECT trip_id FROM trip_media WHERE id = ?");
            $stmt->execute([$mediaId]);
            $tripId = $stmt->fetchColumn();

            if (!$tripId || !$this->isTripLeader($tripId, $user->id)) {
                http_response_code(403);
                echo json_encode(['success' => false, 'error' => 'Only trip leaders can change visibility']);
                return;
            }
        }

        $stmt = $this->db->prepare("UPDATE trip_media SET is_public = ? WHERE id = ?");
        if ($stmt->execute([$isPublic, $mediaId])) {
            echo json_encode(['success' => true]);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Database error']);
        }
    }

    public function delete($mediaId, $source = 'trip', $user = null) {
        if ($source === 'general') {
            if ($user && $user->role !== 'admin') {
                http_response_code(403);
                echo json_encode(['success' => false, 'error' => 'Only admins can delete general media']);
                return;
            }

            // First get file path to delete file
            $stmt = $this->db->prepare("SELECT file_name as file_path FROM general_gallery WHERE id = ?");
            $stmt->execute([$mediaId]);
            $media = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($media) {
                $filePath = __DIR__ . '/../public' . $media['file_path'];
                if (file_exists($filePath)) {
                    unlink($filePath);
                }

                $delStmt = $this->db->prepare("DELETE FROM general_gallery WHERE id = ?");
                if ($delStmt->execute([$mediaId])) {
                    echo json_encode(['success' => true]);
                    return;
                }
            }
        } else {
            // First get file path to delete file
            $stmt = $this->db->prepare("SELECT file_path, user_id, trip_id FROM trip_media WHERE id = ?");
            $stmt->execute([$mediaId]);
            $media = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($media) {
                // Permission check
                if ($user && $user->role !== 'admin') {
                    $isOwner = ($media['user_id'] == $user->id);
                    $isLeader = $this->isTripLeader($media['trip_id'], $user->id);
                    
                    if (!$isOwner && !$isLeader) {
                        http_response_code(403);
                        echo json_encode(['success' => false, 'error' => 'Permission denied']);
                        return;
                    }
                }

                $filePath = __DIR__ . '/../public' . $media['file_path'];
                if (file_exists($filePath)) {
                    unlink($filePath);
                }

                $delStmt = $this->db->prepare("DELETE FROM trip_media WHERE id = ?");
                if ($delStmt->execute([$mediaId])) {
                    echo json_encode(['success' => true]);
                    return;
                }
            }
        }

        http_response_code(500);
        echo json_encode(['success' => false, 'error' => 'Failed to delete']);
    }
}
