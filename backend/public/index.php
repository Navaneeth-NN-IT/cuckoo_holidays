<?php
// Simple front controller for the backend API

// Disable error display for clean JSON responses (errors are still logged)
ini_set('display_errors', '0');
error_reporting(E_ALL);

// Set timezone to India Standard Time
date_default_timezone_set('Asia/Kolkata');

// CORS Configuration - Strict by default
$allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
];
// Add production frontend URL if configured
$frontendUrl = getenv('FRONTEND_URL');
if ($frontendUrl) {
    $allowedOrigins[] = rtrim($frontendUrl, '/');
}

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

// Strict CORS: only allow configured origins
if (in_array($origin, $allowedOrigins)) {
    header('Access-Control-Allow-Origin: ' . $origin);
} elseif (getenv('APP_ENV') !== 'production' && $origin) {
    // In development only, allow the requesting origin
    header('Access-Control-Allow-Origin: ' . $origin);
} elseif ($frontendUrl) {
    // Default to frontend URL in production
    header('Access-Control-Allow-Origin: ' . $frontendUrl);
}

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('X-XSS-Protection: 1; mode=block');
header('Strict-Transport-Security: max-age=31536000; includeSubDomains');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Content-Security-Policy: default-src \'self\'');

// Allow preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Load database connection
require_once __DIR__ . '/../src/Database.php';
require_once __DIR__ . '/../src/JwtHandler.php';
require_once __DIR__ . '/../src/RateLimiter.php';
$db = Database::getConnection();

// Rate limiter for sensitive endpoints
$rateLimiter = new RateLimiter(5, 900); // 5 attempts per 15 minutes

if (!function_exists('getallheaders')) {
    function getallheaders() {
        $headers = [];
        foreach ($_SERVER as $name => $value) {
            if (substr($name, 0, 5) == 'HTTP_') {
                $headers[str_replace(' ', '-', ucwords(strtolower(str_replace('_', ' ', substr($name, 5)))))] = $value;
            }
        }
        return $headers;
    }
}

function requireAuth($requiredRole = null) {
    $headers = getallheaders();
    $authHeader = $headers['Authorization'] ?? '';
    
    // Fallback for some server configurations
    if (!$authHeader && isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $authHeader = $_SERVER['HTTP_AUTHORIZATION'];
    }
    if (!$authHeader && isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        $authHeader = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    }
    
    if (!preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
        http_response_code(401);
        echo json_encode(['success' => false, 'error' => 'Unauthorized: No token provided']);
        exit;
    }
    
    $jwt = new JwtHandler();
    $token = $matches[1];
    $payload = $jwt->validateToken($token);
    
    if (!$payload) {
        http_response_code(401);
        echo json_encode(['success' => false, 'error' => 'Unauthorized: Invalid token']);
        exit;
    }
    
    if ($requiredRole && $payload->role !== $requiredRole && $payload->role !== 'admin') {
        http_response_code(403);
        echo json_encode(['success' => false, 'error' => 'Forbidden: Insufficient permissions']);
        exit;
    }
    
    return $payload;
}

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$method = $_SERVER['REQUEST_METHOD'];

// Normalize URI
$path = strtolower($uri);

// Remove the script's directory from the path to get the relative route
// e.g. if script is at /backend/public/index.php and request is /backend/public/api/packages
// we want /api/packages
$scriptDir = dirname($_SERVER['SCRIPT_NAME']);
// Ensure scriptDir has a leading slash and no trailing slash for consistent replacement
$scriptDir = '/' . trim(str_replace('\\', '/', $scriptDir), '/');

if ($scriptDir !== '/' && strpos($path, $scriptDir) === 0) {
    $path = substr($path, strlen($scriptDir));
}

// Also handle the case where the request is rewritten from root /api to backend/public/index.php
// In that case, the URI might be /api/packages, but the script is in /backend/public.
// The above logic might not strip anything if /api/packages doesn't start with /backend/public.
// So we just ensure $path starts with /api if it's an API request.

// If we are in local dev, we might have /cuckoo/backend/public hardcoded in the request if not using proxy correctly,
// but the previous regex handled that.
// Let's keep the previous regex as a fallback for local dev if needed, or just rely on the new logic.
// Actually, the previous regex was: #^/cuckoo/backend/public(/index\.php)?#i
// Let's just use a cleaner approach: if the path starts with /api, we are good.
// If it starts with /something/api, we want to strip /something.

// Simple fix for now: just ensure we look for /api/ in the path.
if (preg_match('#/api/.*#', $path, $matches)) {
    $path = $matches[0]; // This extracts /api/packages from /whatever/api/packages
} else if ($path === '/api' || $path === '/api/') {
    $path = '/api';
}

// Health check: respond when the path contains /api/health
if (strpos($path, '/api/health') !== false) {
    echo json_encode(['status' => 'ok']);
    exit;
}

// Narrative routes
if (preg_match('#/api/narrative#', $path)) {
    require_once __DIR__ . '/../src/NarrativeController.php';
    $controller = new NarrativeController($db);
    
    // GET /api/narrative - list all
    if ($method === 'GET' && preg_match('#^/api/narrative/?$#i', $path)) {
        $controller->index();
        exit;
    }
    
    // POST /api/narrative/:id - update
    if ($method === 'POST' && preg_match('#^/api/narrative/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->update($matches[1]);
        exit;
    }
}

// Hero routes
if (preg_match('#/api/hero#', $path)) {
    require_once __DIR__ . '/../src/HeroController.php';
    $controller = new HeroController($db);
    
    // GET /api/hero - get content
    if ($method === 'GET' && preg_match('#^/api/hero/?$#i', $path)) {
        $controller->index();
        exit;
    }
    
    // POST /api/hero - update
    if ($method === 'POST' && preg_match('#^/api/hero/?$#i', $path)) {
        requireAuth('admin');
        $controller->update();
        exit;
    }
}

// Backup route
if (preg_match('#/api/backup#', $path)) {
    require_once __DIR__ . '/../src/BackupController.php';
    $controller = new BackupController();
    
    // POST /api/backup - create backup
    if ($method === 'POST' && preg_match('#^/api/backup/?$#i', $path)) {
        requireAuth('admin');
        $controller->createBackup();
        exit;
    }
}

// Package routes
if (preg_match('#/api/packages#', $path)) {
    require_once __DIR__ . '/../src/PackageController.php';
    $controller = new PackageController($db);
    
    // GET /api/packages - list all
    if ($method === 'GET' && preg_match('#^/api/packages/?$#i', $path)) {
        $controller->index();
        exit;
    }
    
    // GET /api/packages/:id - show one
    if ($method === 'GET' && preg_match('#^/api/packages/(\d+)/?$#i', $path, $matches)) {
        $controller->show($matches[1]);
        exit;
    }
    
    // POST /api/packages - create
    if ($method === 'POST' && preg_match('#^/api/packages/?$#i', $path)) {
        requireAuth('admin');
        $controller->store();
        exit;
    }
    
    // PUT /api/packages/:id - update
    if ($method === 'PUT' && preg_match('#^/api/packages/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->update($matches[1]);
        exit;
    }
    
    // PATCH /api/packages/:id - update status
    if ($method === 'PATCH' && preg_match('#^/api/packages/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->updateStatus($matches[1]);
        exit;
    }
    
    // DELETE /api/packages/:id - delete
    if ($method === 'DELETE' && preg_match('#^/api/packages/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->destroy($matches[1]);
        exit;
    }
    
    // GET /api/packages/:id/media - get media
    if ($method === 'GET' && preg_match('#^/api/packages/(\d+)/media/?$#i', $path, $matches)) {
        $controller->getMedia($matches[1]);
        exit;
    }
    
    // POST /api/packages/:id/media - upload media
    if ($method === 'POST' && preg_match('#^/api/packages/(\d+)/media/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->uploadMedia($matches[1]);
        exit;
    }
    
    // PUT /api/packages/:id/media/reorder - reorder media
    if ($method === 'PUT' && preg_match('#^/api/packages/(\d+)/media/reorder/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->reorderMedia($matches[1]);
        exit;
    }
    
    // DELETE /api/packages/:id/media/:mediaId - delete media
    if ($method === 'DELETE' && preg_match('#^/api/packages/(\d+)/media/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->deleteMedia($matches[1], $matches[2]);
        exit;
    }
}

// Route a simple contact POST — match when path contains /api/contact or /api/contact.php
if (preg_match('#^/api/contacts?(?:/(\d+))?(?:\.php)?/?$#i', $path, $matches)) {
    require_once __DIR__ . '/../src/ContactController.php';
    $controller = new ContactController();
    
    // GET /api/contacts - list all (admin only)
    if ($method === 'GET' && !isset($matches[1])) {
        requireAuth('admin');
        $controller->index();
        exit;
    }
    
    // POST /api/contact - create new (public, rate limited)
    if ($method === 'POST' && !isset($matches[1])) {
        // Rate limit contact form to prevent spam (10 per hour)
        $contactRateLimiter = new RateLimiter(10, 3600);
        $rateCheck = $contactRateLimiter->check('contact_form');
        if (!$rateCheck['allowed']) {
            http_response_code(429);
            echo json_encode(['success' => false, 'error' => 'Too many submissions. Please try again later.']);
            exit;
        }
        $controller->store();
        exit;
    }
    
    // PATCH /api/contacts/:id - update status (admin only)
    if ($method === 'PATCH' && isset($matches[1])) {
        requireAuth('admin');
        $controller->updateStatus($matches[1]);
        exit;
    }
    
    // DELETE /api/contacts/:id - delete (admin only)
    if ($method === 'DELETE' && isset($matches[1])) {
        requireAuth('admin');
        $controller->delete($matches[1]);
        exit;
    }
}

// Vehicle Owner routes
if (preg_match('#/api/vehicle-owners#', $path)) {
    require_once __DIR__ . '/../src/VehicleOwnerController.php';
    $controller = new VehicleOwnerController($db);
    
    // GET /api/vehicle-owners - list all
    if ($method === 'GET' && preg_match('#^/api/vehicle-owners/?$#i', $path)) {
        requireAuth('admin');
        $controller->index();
        exit;
    }
    
    // GET /api/vehicle-owners/:id - show one
    if ($method === 'GET' && preg_match('#^/api/vehicle-owners/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->show($matches[1]);
        exit;
    }
    
    // POST /api/vehicle-owners - create
    if ($method === 'POST' && preg_match('#^/api/vehicle-owners/?$#i', $path)) {
        requireAuth('admin');
        $controller->store();
        exit;
    }
    
    // PUT /api/vehicle-owners/:id - update
    if ($method === 'PUT' && preg_match('#^/api/vehicle-owners/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->update($matches[1]);
        exit;
    }
    
    // DELETE /api/vehicle-owners/:id - delete
    if ($method === 'DELETE' && preg_match('#^/api/vehicle-owners/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->destroy($matches[1]);
        exit;
    }
}

// Vehicle routes
if (preg_match('#/api/vehicles#', $path)) {
    require_once __DIR__ . '/../src/VehicleController.php';
    $controller = new VehicleController($db);
    
    // GET /api/vehicles - list all
    if ($method === 'GET' && preg_match('#^/api/vehicles/?$#i', $path)) {
        requireAuth('admin');
        $controller->index();
        exit;
    }
    
    // GET /api/vehicles/:id - show one
    if ($method === 'GET' && preg_match('#^/api/vehicles/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->show($matches[1]);
        exit;
    }
    
    // POST /api/vehicles - create
    if ($method === 'POST' && preg_match('#^/api/vehicles/?$#i', $path)) {
        requireAuth('admin');
        $controller->store();
        exit;
    }
    
    // PUT /api/vehicles/:id - update
    if ($method === 'PUT' && preg_match('#^/api/vehicles/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->update($matches[1]);
        exit;
    }
    
    // PATCH /api/vehicles/:id/toggle - toggle status
    if ($method === 'PATCH' && preg_match('#^/api/vehicles/(\d+)/toggle/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->toggleStatus($matches[1]);
        exit;
    }

    // GET /api/vehicles/:id/history - get vehicle history
    if ($method === 'GET' && preg_match('#^/api/vehicles/(\d+)/history/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->history($matches[1]);
        exit;
    }

    // GET /api/vehicles/:id/photos - list photos
    if ($method === 'GET' && preg_match('#^/api/vehicles/(\d+)/photos/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->getPhotos($matches[1]);
        exit;
    }

    // POST /api/vehicles/:id/photos - upload photo
    if ($method === 'POST' && preg_match('#^/api/vehicles/(\d+)/photos/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->uploadPhoto($matches[1]);
        exit;
    }

    // DELETE /api/vehicles/:id/photos/:photoId - delete photo
    if ($method === 'DELETE' && preg_match('#^/api/vehicles/(\d+)/photos/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->deletePhoto($matches[1], $matches[2]);
        exit;
    }
    
    // DELETE /api/vehicles/:id - delete
    if ($method === 'DELETE' && preg_match('#^/api/vehicles/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->destroy($matches[1]);
        exit;
    }
}

// Driver routes
if (preg_match('#/api/drivers#', $path)) {
    require_once __DIR__ . '/../src/DriverController.php';
    $controller = new DriverController($db);
    
    // GET /api/drivers - list all
    if ($method === 'GET' && preg_match('#^/api/drivers/?$#i', $path)) {
        requireAuth('admin');
        $controller->index();
        exit;
    }
    
    // GET /api/drivers/:id - show one
    if ($method === 'GET' && preg_match('#^/api/drivers/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->show($matches[1]);
        exit;
    }
    
    // GET /api/drivers/:id/trips - get driver trips
    if ($method === 'GET' && preg_match('#^/api/drivers/(\d+)/trips/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->getTrips($matches[1]);
        exit;
    }

    // POST /api/drivers - create
    if ($method === 'POST' && preg_match('#^/api/drivers/?$#i', $path)) {
        requireAuth('admin');
        $controller->store();
        exit;
    }
    
    // PUT /api/drivers/:id - update
    if ($method === 'PUT' && preg_match('#^/api/drivers/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->update($matches[1]);
        exit;
    }
    
    // DELETE /api/drivers/:id - delete
    if ($method === 'DELETE' && preg_match('#^/api/drivers/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->destroy($matches[1]);
        exit;
    }
}

// Acting Driver routes
if (preg_match('#/api/acting-drivers#', $path)) {
    require_once __DIR__ . '/../src/ActingDriverController.php';
    $controller = new ActingDriverController($db);
    
    // GET /api/acting-drivers - list all
    if ($method === 'GET' && preg_match('#^/api/acting-drivers/?$#i', $path)) {
        requireAuth('admin');
        $controller->index();
        exit;
    }
    
    // GET /api/acting-drivers/:id - show one
    if ($method === 'GET' && preg_match('#^/api/acting-drivers/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->show($matches[1]);
        exit;
    }
    
    // GET /api/acting-drivers/:id/trips - get acting driver trips
    if ($method === 'GET' && preg_match('#^/api/acting-drivers/(\d+)/trips/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->getTrips($matches[1]);
        exit;
    }

    // POST /api/acting-drivers - create
    if ($method === 'POST' && preg_match('#^/api/acting-drivers/?$#i', $path)) {
        requireAuth('admin');
        $controller->store();
        exit;
    }
    
    // PUT /api/acting-drivers/:id - update
    if ($method === 'PUT' && preg_match('#^/api/acting-drivers/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->update($matches[1]);
        exit;
    }
    
    // DELETE /api/acting-drivers/:id - delete
    if ($method === 'DELETE' && preg_match('#^/api/acting-drivers/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->destroy($matches[1]);
        exit;
    }
}

// Public Media Route
if ($method === 'GET' && preg_match('#^/api/media/public/?$#i', $path)) {
    require_once __DIR__ . '/../src/MediaController.php';
    $mediaController = new MediaController();
    $mediaController->getAllPublicMedia();
    exit;
}

// Update Media Order
if ($method === 'POST' && preg_match('#^/api/media/order/?$#i', $path)) {
    requireAuth('admin');
    require_once __DIR__ . '/../src/MediaController.php';
    $mediaController = new MediaController();
    $mediaController->updateOrder();
    exit;
}

// General Media Routes
if (preg_match('#/api/media/general#', $path)) {
    require_once __DIR__ . '/../src/MediaController.php';
    $mediaController = new MediaController();

    // POST /api/media/general - upload to general gallery
    if ($method === 'POST' && preg_match('#^/api/media/general/?$#i', $path)) {
        $user = requireAuth('admin');
        $mediaController->upload('general', $user);
        exit;
    }

    // DELETE /api/media/general/:id - delete from general gallery
    if ($method === 'DELETE' && preg_match('#^/api/media/general/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $mediaController->delete($matches[1], 'general');
        exit;
    }
}

// Admin Trip Planning routes
if (preg_match('#/api/admin/trip-planning#', $path)) {
    require_once __DIR__ . '/../src/TripController.php';
    $controller = new TripController($db);

    // GET /api/admin/trip-planning/check - check availability
    if ($method === 'GET' && preg_match('#^/api/admin/trip-planning/check/?$#i', $path)) {
        requireAuth('admin');
        $date = $_GET['date'] ?? date('Y-m-d');
        $controller->checkAvailability($date);
        exit;
    }
}

// Trip routes
if (preg_match('#/api/trips#', $path)) {
    require_once __DIR__ . '/../src/TripController.php';
    $controller = new TripController($db);
    
    // GET /api/trips - list all
    if ($method === 'GET' && preg_match('#^/api/trips/?$#i', $path)) {
        requireAuth('admin');
        $controller->index();
        exit;
    }
    
    // GET /api/trips/completed - get completed trips for public listing (must come before /:id)
    if ($method === 'GET' && preg_match('#^/api/trips/completed/?$#i', $path)) {
        $controller->getCompletedTrips();
        exit;
    }
    
    // GET /api/trips/:id/public - show public trip details (must come before /:id)
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/public/?$#i', $path, $matches)) {
        $controller->showPublic($matches[1]);
        exit;
    }
    
    // GET /api/trips/completed - get completed trips
    if ($method === 'GET' && preg_match('#^/api/trips/completed/?$#i', $path)) {
        $controller->getCompletedTrips();
        exit;
    }

    // GET /api/trips/:id/public - show public details
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/public/?$#i', $path, $matches)) {
        $controller->showPublic($matches[1]);
        exit;
    }

    // GET /api/trips/:id - show one
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/?$#i', $path, $matches)) {
        $user = requireAuth();
        $controller->show($matches[1], $user);
        exit;
    }
    
    // POST /api/trips/join - user joins trip with code
    if ($method === 'POST' && preg_match('#^/api/trips/join/?$#i', $path)) {
        $user = requireAuth();
        $controller->joinTrip($user->id);
        exit;
    }

    // POST /api/trips/:id/leave - user leaves trip
    if ($method === 'POST' && preg_match('#^/api/trips/(\d+)/leave/?$#i', $path, $matches)) {
        $user = requireAuth();
        $controller->leaveTrip($matches[1], $user->id);
        exit;
    }
    
    // POST /api/trips - create
    if ($method === 'POST' && preg_match('#^/api/trips/?$#i', $path)) {
        requireAuth('admin');
        $controller->store();
        exit;
    }
    
    // PUT /api/trips/:id - update
    if ($method === 'PUT' && preg_match('#^/api/trips/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->update($matches[1]);
        exit;
    }
    
    // DELETE /api/trips/:id - delete
    if ($method === 'DELETE' && preg_match('#^/api/trips/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->destroy($matches[1]);
        exit;
    }

    // GET /api/trips/:id/reviews
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/reviews/?$#i', $path, $matches)) {
        $controller->getReviews($matches[1]);
        exit;
    }

    // POST /api/trips/:id/reviews
    if ($method === 'POST' && preg_match('#^/api/trips/(\d+)/reviews/?$#i', $path, $matches)) {
        $user = requireAuth();
        $controller->addReview($matches[1], $user);
        exit;
    }
    
    // GET /api/trips/:id/participants - get participants
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/participants/?$#i', $path, $matches)) {
        $user = requireAuth();
        $controller->getParticipants($matches[1], $user);
        exit;
    }
    
    // POST /api/trips/:id/participants - add participant
    if ($method === 'POST' && preg_match('#^/api/trips/(\d+)/participants/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->addParticipant($matches[1]);
        exit;
    }
    
    // PUT /api/trips/:id/payment - update payment
    if ($method === 'PUT' && preg_match('#^/api/trips/(\d+)/payment/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->updatePayment($matches[1]);
        exit;
    }
    
    // PATCH /api/trips/:id/status - update status
    if ($method === 'PATCH' && preg_match('#^/api/trips/(\d+)/status/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->updateStatus($matches[1]);
        exit;
    }
    
    // DELETE /api/trips/:id/participants/:participantId - remove participant
    if ($method === 'DELETE' && preg_match('#^/api/trips/(\d+)/participants/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->removeParticipant($matches[1], $matches[2]);
        exit;
    }

    // PATCH /api/trips/:id/participants/:participantId/details - update participant details (emergency contact)
    if ($method === 'PATCH' && preg_match('#^/api/trips/(\d+)/participants/(\d+)/details/?$#i', $path, $matches)) {
        $user = requireAuth();
        $controller->updateParticipantDetails($matches[1], $matches[2], $user);
        exit;
    }

    // PATCH /api/trips/:id/participants/:participantId/role - update participant role
    if ($method === 'PATCH' && preg_match('#^/api/trips/(\d+)/participants/(\d+)/role/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->updateParticipantRole($matches[1], $matches[2]);
        exit;
    }

    // GET /api/trips/:id/places - get places
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/places/?$#i', $path, $matches)) {
        // Public read allowed for itinerary details
        $controller->getPlaces($matches[1]);
        exit;
    }

    // POST /api/trips/:id/places - add place
    if ($method === 'POST' && preg_match('#^/api/trips/(\d+)/places/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->addPlace($matches[1]);
        exit;
    }

    // DELETE /api/trips/:id/places/:placeId - remove place
    if ($method === 'DELETE' && preg_match('#^/api/trips/(\d+)/places/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->removePlace($matches[1], $matches[2]);
        exit;
    }

    // PUT /api/trips/:id/places/:placeId - update place (cost/details)
    if ($method === 'PUT' && preg_match('#^/api/trips/(\d+)/places/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->updatePlace($matches[1], $matches[2]);
        exit;
    }

    // Line item endpoints for place expenses
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/places/(\d+)/expenses/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->getPlaceExpenses($matches[1], $matches[2]);
        exit;
    }
    if ($method === 'POST' && preg_match('#^/api/trips/(\d+)/places/(\d+)/expenses/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->addPlaceExpense($matches[1], $matches[2]);
        exit;
    }
    if ($method === 'DELETE' && preg_match('#^/api/trips/(\d+)/places/(\d+)/expenses/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->removePlaceExpense($matches[1], $matches[2], $matches[3]);
        exit;
    }

    // GET /api/trips/:id/accommodation - get accommodation
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/accommodation/?$#i', $path, $matches)) {
        // Public read allowed for itinerary details
        $controller->getAccommodation($matches[1]);
        exit;
    }

    // POST /api/trips/:id/accommodation - add accommodation
    if ($method === 'POST' && preg_match('#^/api/trips/(\d+)/accommodation/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->addAccommodation($matches[1]);
        exit;
    }

    // DELETE /api/trips/:id/accommodation/:accommodationId - remove accommodation
    if ($method === 'DELETE' && preg_match('#^/api/trips/(\d+)/accommodation/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->removeAccommodation($matches[1], $matches[2]);
        exit;
    }

    // Media Routes
    if (preg_match('#/api/trips/\d+/media#', $path)) {
        require_once __DIR__ . '/../src/MediaController.php';
        $mediaController = new MediaController();

        // GET /api/trips/:id/media
        if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/media/?$#i', $path, $matches)) {
            $mediaController->getByTrip($matches[1]);
            exit;
        }

        // POST /api/trips/:id/media
        if ($method === 'POST' && preg_match('#^/api/trips/(\d+)/media/?$#i', $path, $matches)) {
            $user = requireAuth(); // Allow participants to upload
            $mediaController->upload($matches[1], $user);
            exit;
        }

        // PUT /api/trips/:id/media/:mediaId
        if ($method === 'PUT' && preg_match('#^/api/trips/(\d+)/media/(\d+)/?$#i', $path, $matches)) {
            $user = requireAuth();
            $mediaController->toggleVisibility($matches[2], $user);
            exit;
        }

        // DELETE /api/trips/:id/media/:mediaId
        if ($method === 'DELETE' && preg_match('#^/api/trips/(\d+)/media/(\d+)/?$#i', $path, $matches)) {
            $user = requireAuth();
            $mediaController->delete($matches[2], 'trip', $user);
            exit;
        }
    }

    // PUT /api/trips/:id/accommodation/:accommodationId - update accommodation (charges/details)
    if ($method === 'PUT' && preg_match('#^/api/trips/(\d+)/accommodation/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->updateAccommodation($matches[1], $matches[2]);
        exit;
    }

    // Line item endpoints for accommodation charges
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/accommodation/(\d+)/charges/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->getAccommodationCharges($matches[1], $matches[2]);
        exit;
    }
    if ($method === 'POST' && preg_match('#^/api/trips/(\d+)/accommodation/(\d+)/charges/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->addAccommodationCharge($matches[1], $matches[2]);
        exit;
    }
    if ($method === 'DELETE' && preg_match('#^/api/trips/(\d+)/accommodation/(\d+)/charges/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->removeAccommodationCharge($matches[1], $matches[2], $matches[3]);
        exit;
    }

    // POST /api/trips/:id/accommodation/:accommodationId/photos - upload photo
    if ($method === 'POST' && preg_match('#^/api/trips/(\d+)/accommodation/(\d+)/photos/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->uploadAccommodationPhoto($matches[1], $matches[2]);
        exit;
    }

    // DELETE /api/trips/:id/accommodation/:accommodationId/photos/:photoId - remove photo
    if ($method === 'DELETE' && preg_match('#^/api/trips/(\d+)/accommodation/(\d+)/photos/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->removeAccommodationPhoto($matches[1], $matches[2], $matches[3]);
        exit;
    }
    
    // GET /api/trips/:id/itinerary - get itinerary
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/itinerary/?$#i', $path, $matches)) {
        $controller->getItinerary($matches[1]);
        exit;
    }
    
    // POST /api/trips/:id/itinerary - add itinerary day
    if ($method === 'POST' && preg_match('#^/api/trips/(\d+)/itinerary/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->addItinerary($matches[1]);
        exit;
    }
    
    // PUT /api/trips/:id/itinerary/:itineraryId - update itinerary day
    if ($method === 'PUT' && preg_match('#^/api/trips/(\d+)/itinerary/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->updateItinerary($matches[1], $matches[2]);
        exit;
    }
    
    // DELETE /api/trips/:id/itinerary/:itineraryId - remove itinerary day
    if ($method === 'DELETE' && preg_match('#^/api/trips/(\d+)/itinerary/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->removeItinerary($matches[1], $matches[2]);
        exit;
    }
    
    // GET /api/trips/:id/activities - get activities
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/activities/?$#i', $path, $matches)) {
        // Public read allowed? Or user specific? Let's assume public for now as it's part of trip details
        $controller->getActivities($matches[1]);
        exit;
    }
    
    // POST /api/trips/:id/activities - add activity
    if ($method === 'POST' && preg_match('#^/api/trips/(\d+)/activities/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->addActivity($matches[1]);
        exit;
    }

    // PUT /api/trips/:id/activities/:activityId - update activity
    if ($method === 'PUT' && preg_match('#^/api/trips/(\d+)/activities/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->updateActivity($matches[1], $matches[2]);
        exit;
    }
    
    // DELETE /api/trips/:id/activities/:activityId - remove activity
    if ($method === 'DELETE' && preg_match('#^/api/trips/(\d+)/activities/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->removeActivity($matches[1], $matches[2]);
        exit;
    }
}

// Transport routes
if (preg_match('#/api/transport#', $path)) {
    require_once __DIR__ . '/../src/TransportController.php';
    $controller = new TransportController($db);
    
    // GET /api/transport/available-vehicles - get available vehicles
    if ($method === 'GET' && preg_match('#^/api/transport/available-vehicles/?$#i', $path)) {
        requireAuth('admin');
        $controller->getAvailableVehicles();
        exit;
    }
    
    // GET /api/transport/available-drivers - get available drivers
    if ($method === 'GET' && preg_match('#^/api/transport/available-drivers/?$#i', $path)) {
        requireAuth('admin');
        $controller->getAvailableDrivers();
        exit;
    }
    
    // GET /api/transport/available-acting-drivers - get available acting drivers
    if ($method === 'GET' && preg_match('#^/api/transport/available-acting-drivers/?$#i', $path)) {
        requireAuth('admin');
        $controller->getAvailableActingDrivers();
        exit;
    }
}

// Trip transport routes
if (preg_match('#/api/trips/(\d+)/transport#', $path)) {
    require_once __DIR__ . '/../src/TransportController.php';
    $controller = new TransportController($db);
    
    // GET /api/trips/:id/transport - get transport
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/transport/?$#i', $path, $matches)) {
        $user = requireAuth();
        if ($user->role !== 'admin') {
            // Check if user is a participant
            $stmt = $db->prepare("SELECT 1 FROM trip_participants WHERE trip_id = ? AND user_id = ?");
            $stmt->execute([$matches[1], $user->id]);
            if (!$stmt->fetch()) {
                http_response_code(403);
                echo json_encode(['success' => false, 'error' => 'Forbidden']);
                exit;
            }
        }
        $controller->getTransport($matches[1]);
        exit;
    }
    
    // POST /api/trips/:id/transport - assign transport
    if ($method === 'POST' && preg_match('#^/api/trips/(\d+)/transport/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->assignTransport($matches[1]);
        exit;
    }
    
    // PUT /api/trips/:id/transport - update transport
    if ($method === 'PUT' && preg_match('#^/api/trips/(\d+)/transport/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->updateTransport($matches[1]);
        exit;
    }
    
    // GET /api/trips/:id/transport/summary - get transport summary
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/transport/summary/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->getTransportSummary($matches[1]);
        exit;
    }
}

// Trip Planning routes
if (preg_match('#/api/trips/(\d+)/(itinerary|places|accommodation)#', $path, $matches)) {
    require_once __DIR__ . '/../src/TripPlanningController.php';
    $controller = new TripPlanningController($db);
    $tripId = $matches[1];
    $type = $matches[2];
    
    // GET trip planning data
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/(itinerary|places|accommodation)/?$#i', $path, $matches)) {
        switch($matches[2]) {
            case 'itinerary':
                $controller->getItinerary($matches[1]);
                break;
            case 'places':
                $controller->getPlaces($matches[1]);
                break;
            case 'accommodation':
                $controller->getAccommodation($matches[1]);
                break;
        }
        exit;
    }
    
    // POST add planning data
    if ($method === 'POST' && preg_match('#^/api/trips/(\d+)/(itinerary|places|accommodation)/?$#i', $path, $matches)) {
        requireAuth('admin');
        switch($matches[2]) {
            case 'itinerary':
                $controller->addItinerary($matches[1]);
                break;
            case 'places':
                $controller->addPlace($matches[1]);
                break;
            case 'accommodation':
                $controller->addAccommodation($matches[1]);
                break;
        }
        exit;
    }
    
    // DELETE planning item
    if ($method === 'DELETE' && preg_match('#^/api/trips/\d+/(itinerary|places|accommodation)/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->deleteItem($matches[1], $matches[2]);
        exit;
    }
}

// Expense routes
if (preg_match('#/api/trips/(\d+)/(expenses|payments)#', $path)) {
    require_once __DIR__ . '/../src/ExpenseController.php';
    $controller = new ExpenseController($db);
    
    // GET /api/trips/:id/expenses - get expenses
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/expenses/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->getExpenses($matches[1]);
        exit;
    }
    
    // PUT /api/trips/:id/expenses - update expenses
    if ($method === 'PUT' && preg_match('#^/api/trips/(\d+)/expenses/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->updateExpenses($matches[1]);
        exit;
    }
    
    // GET /api/trips/:id/expenses/summary - get financial summary
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/expenses/summary/?$#i', $path, $matches)) {
        $user = requireAuth();
        
        // Allow if admin OR if user is a participant of the trip
        if ($user->role !== 'admin') {
            $stmt = $db->prepare("SELECT id FROM trip_participants WHERE trip_id = ? AND user_id = ?");
            $stmt->execute([$matches[1], $user->id]);
            if (!$stmt->fetch()) {
                http_response_code(403);
                echo json_encode(['success' => false, 'error' => 'Forbidden: You are not a participant of this trip']);
                exit;
            }
        }

        $controller->getTripSummary($matches[1]);
        exit;
    }

    // PUT /api/trips/:id/payments - update trip payment details
    if ($method === 'PUT' && preg_match('#^/api/trips/(\d+)/payments/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->updateTripPayment($matches[1]);
        exit;
    }
}

// Member payment routes
if (preg_match('#/api/trips/(\d+)/member-payments#', $path)) {
    require_once __DIR__ . '/../src/ExpenseController.php';
    $controller = new ExpenseController($db);
    
    // GET /api/trips/:id/member-payments/:userId - get specific member payment
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/member-payments/(\d+)/?$#i', $path, $matches)) {
        $user = requireAuth();
        // Allow if admin or if the user ID matches the token ID
        if ($user->role !== 'admin' && $user->id != $matches[2]) {
            http_response_code(403);
            echo json_encode(['success' => false, 'error' => 'Forbidden']);
            exit;
        }
        $controller->getMemberPayment($matches[1], $matches[2]);
        exit;
    }
    
    // GET /api/trips/:id/member-payments - get all member payments
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/member-payments/?$#i', $path, $matches)) {
        $user = requireAuth();
        $controller->getMemberPayments($matches[1], $user);
        exit;
    }
    
    // PUT /api/trips/:id/member-payments - update member payment
    if ($method === 'PUT' && preg_match('#^/api/trips/(\d+)/member-payments/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->updateMemberPayment($matches[1]);
        exit;
    }
}

// Food plan routes
if (preg_match('#/api/trips/(\d+)/food-plans#', $path)) {
    require_once __DIR__ . '/../src/FoodPlanController.php';
    $controller = new FoodPlanController($db);
    
    // GET /api/trips/:id/food-plans - get all food plans
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/food-plans/?$#i', $path, $matches)) {
        $controller->getFoodPlans($matches[1]);
        exit;
    }
    
    // POST /api/trips/:id/food-plans - create food plan
    if ($method === 'POST' && preg_match('#^/api/trips/(\d+)/food-plans/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->createFoodPlan($matches[1]);
        exit;
    }
    
    // PUT /api/trips/:id/food-plans/:planId - update food plan
    if ($method === 'PUT' && preg_match('#^/api/trips/(\d+)/food-plans/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->updateFoodPlan($matches[1], $matches[2]);
        exit;
    }
    
    // DELETE /api/trips/:id/food-plans/:planId - delete food plan
    if ($method === 'DELETE' && preg_match('#^/api/trips/(\d+)/food-plans/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->deleteFoodPlan($matches[1], $matches[2]);
        exit;
    }
}

// Food preferences routes
if (preg_match('#/api/trips/(\d+)/food-preferences#', $path)) {
    require_once __DIR__ . '/../src/FoodPlanController.php';
    $controller = new FoodPlanController($db);
    
    // GET /api/trips/:id/food-preferences - get food preference counts by day
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/food-preferences/?$#i', $path, $matches)) {
        $controller->getFoodPreferences($matches[1]);
        exit;
    }

    // GET /api/trips/:id/food-preferences/all - get all preferences for leader
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/food-preferences/all/?$#i', $path, $matches)) {
        $user = requireAuth();
        $controller->getAllTripPreferences($matches[1], $user);
        exit;
    }
    
    // GET /api/trips/:id/food-preferences/:userId - get participant preferences
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/food-preferences/(\d+)/?$#i', $path, $matches)) {
        $user = requireAuth();
        if ($user->role !== 'admin' && $user->id != $matches[2]) {
            http_response_code(403);
            echo json_encode(['success' => false, 'error' => 'Forbidden']);
            exit;
        }
        $controller->getParticipantPreferences($matches[1], $matches[2]);
        exit;
    }
    
    // POST /api/trips/:id/food-preferences/:userId - update participant preferences
    if ($method === 'POST' && preg_match('#^/api/trips/(\d+)/food-preferences/(\d+)/?$#i', $path, $matches)) {
        $user = requireAuth();
        if ($user->role !== 'admin' && $user->id != $matches[2]) {
            http_response_code(403);
            echo json_encode(['success' => false, 'error' => 'Forbidden']);
            exit;
        }
        $controller->updateParticipantPreferences($matches[1], $matches[2]);
        exit;
    }
}

// Auth routes
if (preg_match('#/api/auth#', $path)) {
    require_once __DIR__ . '/../src/AuthController.php';
    $controller = new AuthController($db);
    
    // POST /api/auth/register - register new user
    if ($method === 'POST' && preg_match('#^/api/auth/register/?$#i', $path)) {
        // Rate limit registration attempts
        $rateCheck = $rateLimiter->check('auth_register');
        if (!$rateCheck['allowed']) {
            http_response_code(429);
            echo json_encode(['success' => false, 'error' => $rateCheck['message']]);
            exit;
        }
        $controller->register();
        exit;
    }
    
    // POST /api/auth/login - login user
    if ($method === 'POST' && preg_match('#^/api/auth/login/?$#i', $path)) {
        // Rate limit login attempts to prevent brute force
        $rateCheck = $rateLimiter->check('auth_login');
        if (!$rateCheck['allowed']) {
            http_response_code(429);
            echo json_encode(['success' => false, 'error' => $rateCheck['message']]);
            exit;
        }
        $controller->login();
        exit;
    }

    // POST /api/auth/google-login - google login
    if ($method === 'POST' && preg_match('#^/api/auth/google-login/?$#i', $path)) {
        $controller->googleLogin();
        exit;
    }
    
    // GET /api/auth/user/:id/trips - get user's trips
    if ($method === 'GET' && preg_match('#^/api/auth/user/(\d+)/trips/?$#i', $path, $matches)) {
        $user = requireAuth();
        // Allow if admin or if the user ID matches the token ID
        if ($user->role !== 'admin' && $user->id != $matches[1]) {
            http_response_code(403);
            echo json_encode(['success' => false, 'error' => 'Forbidden']);
            exit;
        }
        $controller->getUserTrips($matches[1]);
        exit;
    }
}

// User routes
if (preg_match('#/api/users#', $path)) {
    require_once __DIR__ . '/../src/UserController.php';
    $controller = new UserController($db);
    
    // GET /api/users - list all
    if ($method === 'GET' && preg_match('#^/api/users/?$#i', $path)) {
        requireAuth('admin');
        $controller->index();
        exit;
    }
    
    // GET /api/users/:id - show one
    if ($method === 'GET' && preg_match('#^/api/users/(\d+)/?$#i', $path, $matches)) {
        $user = requireAuth();
        if ($user->role !== 'admin' && $user->id != $matches[1]) {
            http_response_code(403);
            echo json_encode(['success' => false, 'error' => 'Forbidden']);
            exit;
        }
        $controller->show($matches[1]);
        exit;
    }
    
    // POST /api/users - create
    if ($method === 'POST' && preg_match('#^/api/users/?$#i', $path)) {
        requireAuth('admin');
        $controller->store();
        exit;
    }
    
    // PUT /api/users/:id - update
    if ($method === 'PUT' && preg_match('#^/api/users/(\d+)/?$#i', $path, $matches)) {
        $user = requireAuth();
        if ($user->role !== 'admin' && $user->id != $matches[1]) {
            http_response_code(403);
            echo json_encode(['success' => false, 'error' => 'Forbidden']);
            exit;
        }
        $controller->update($matches[1]);
        exit;
    }
    
    // DELETE /api/users/:id - delete
    if ($method === 'DELETE' && preg_match('#^/api/users/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->destroy($matches[1]);
        exit;
    }
    
    // GET /api/users/trips/:tripId/members - get trip members
    if ($method === 'GET' && preg_match('#^/api/users/trips/(\d+)/members/?$#i', $path, $matches)) {
        requireAuth();
        $controller->getTripMembers($matches[1]);
        exit;
    }
    
    // POST /api/users/trips/:tripId/members - add member to trip
    if ($method === 'POST' && preg_match('#^/api/users/trips/(\d+)/members/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->addTripMember($matches[1]);
        exit;
    }
    
    // DELETE /api/users/trips/:tripId/members/:participantId - remove member
    if ($method === 'DELETE' && preg_match('#^/api/users/trips/(\d+)/members/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->removeTripMember($matches[1], $matches[2]);
        exit;
    }
    
    // PUT /api/users/trips/:tripId/payments/:userId - update member payment
    if ($method === 'PUT' && preg_match('#^/api/users/trips/(\d+)/payments/(\d+)/?$#i', $path, $matches)) {
        $user = requireAuth();
        
        // Allow if admin OR if user is leader of the trip
        if ($user->role !== 'admin') {
            $stmt = $db->prepare("SELECT role_in_trip FROM trip_participants WHERE trip_id = ? AND user_id = ?");
            $stmt->execute([$matches[1], $user->id]);
            $participant = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if (!$participant || $participant['role_in_trip'] !== 'leader') {
                http_response_code(403);
                echo json_encode(['success' => false, 'error' => 'Forbidden: Only Admins or Trip Leaders can update payments']);
                exit;
            }
        }

        $controller->updateMemberPayment($matches[1], $matches[2]);
        exit;
    }
    
    // GET /api/users/trips/:tripId/food-preferences/:userId - get user food preferences
    if ($method === 'GET' && preg_match('#^/api/users/trips/(\d+)/food-preferences/(\d+)/?$#i', $path, $matches)) {
        $user = requireAuth();
        if ($user->role !== 'admin' && $user->id != $matches[2]) {
            http_response_code(403);
            echo json_encode(['success' => false, 'error' => 'Forbidden']);
            exit;
        }
        require_once __DIR__ . '/../src/FoodPlanController.php';
        $foodController = new FoodPlanController($db);
        $foodController->getUserFoodPreferences($matches[1], $matches[2]);
        exit;
    }
}

// Food Plan routes
if (preg_match('#/api/food#', $path)) {
    require_once __DIR__ . '/../src/FoodPlanController.php';
    $controller = new FoodPlanController($db);
    
    // GET /api/trips/:id/food-plans - get food plans
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/food-plans/?$#i', $path, $matches)) {
        $controller->getFoodPlans($matches[1]);
        exit;
    }
    
    // POST /api/users/trips/:tripId/food-preferences/:userId - set user food preference
    if ($method === 'POST' && preg_match('#^/api/users/trips/(\d+)/food-preferences/(\d+)/?$#i', $path, $matches)) {
        $user = requireAuth();
        if ($user->role !== 'admin' && $user->id != $matches[2]) {
            http_response_code(403);
            echo json_encode(['success' => false, 'error' => 'Forbidden']);
            exit;
        }
        $controller->setUserFoodPreference($matches[1], $matches[2]);
        exit;
    }
    
    // GET /api/trips/:tripId/food-summary - get leader food summary
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/food-summary/?$#i', $path, $matches)) {
        $user = requireAuth();
        $controller->getLeaderFoodSummary($matches[1], $user);
        exit;
    }
}

// Review routes
if (preg_match('#/api/reviews#', $path) || preg_match('#/api/trips/\d+/reviews#', $path)) {
    require_once __DIR__ . '/../src/ReviewController.php';
    $controller = new ReviewController();

    // GET /api/reviews - get all reviews (admin)
    if ($method === 'GET' && preg_match('#^/api/reviews/?$#i', $path)) {
        requireAuth('admin');
        $controller->getAllReviews();
        exit;
    }

    // GET /api/reviews/featured - get featured reviews (public)
    if ($method === 'GET' && preg_match('#^/api/reviews/featured/?$#i', $path)) {
        $controller->getFeaturedReviews();
        exit;
    }

    // POST /api/reviews - create review
    if ($method === 'POST' && preg_match('#^/api/reviews/?$#i', $path)) {
        requireAuth(); // Any authenticated user can review
        $controller->createReview();
        exit;
    }

    // DELETE /api/reviews/:id - delete review (admin)
    if ($method === 'DELETE' && preg_match('#^/api/reviews/(\d+)/?$#i', $path, $matches)) {
        requireAuth('admin');
        $controller->deleteReview($matches[1]);
        exit;
    }
    
    // GET /api/trips/:id/reviews - get reviews for a trip
    if ($method === 'GET' && preg_match('#^/api/trips/(\d+)/reviews/?$#i', $path, $matches)) {
        $controller->getReviewsByTrip($matches[1]);
        exit;
    }
}

http_response_code(404);
echo json_encode(['error' => 'Endpoint not found']);
