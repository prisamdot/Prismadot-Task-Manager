<?php
/**
 * Docker Database Configuration for Prisma Task API
 * This file overrides the default config.php for Docker environment
 */

// Database Configuration for Docker
define('DB_HOST', $_ENV['DB_HOST'] ?? 'mysql');
define('DB_NAME', $_ENV['DB_NAME'] ?? 'task_manager_db');
define('DB_USER', $_ENV['DB_USER'] ?? 'taskuser');
define('DB_PASS', $_ENV['DB_PASS'] ?? 'taskpass123');
define('DB_CHARSET', 'utf8mb4');

// CORS Configuration
define('CORS_ORIGINS', [
    'http://localhost:8080',
    'http://localhost:5174',
    'http://localhost:3000',
    'http://localhost:3001', 
    'http://localhost:5173',
    'http://localhost:4173',
    'http://localhost:4200',
    'http://127.0.0.1:8080',
    'http://127.0.0.1:5174',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:3001',
    'http://127.0.0.1:5173',
    'https://tasks.prismadot.com',
    'http://tasks.prismadot.com',
    'https://prismadot.com',
    'http://prismadot.com',
    'https://www.prismadot.com',
    'http://www.prismadot.com',
    'https://apitasks.prismadot.com',
    'http://apitasks.prismadot.com'
]);

// Error Reporting (disable in production)
error_reporting(E_ALL);
ini_set('display_errors', 0); // Set to 0 in production

// Set default timezone
date_default_timezone_set('UTC');

// Set JSON content type
header('Content-Type: application/json; charset=utf-8');

// Enable CORS
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

// Normalize the origin by removing trailing slashes
$normalizedOrigin = rtrim($origin, '/');

// Check if the normalized origin is in our allowed list
$allowedOrigins = array_map('rtrim', CORS_ORIGINS); // Remove trailing slashes from allowed origins
if (in_array($normalizedOrigin, $allowedOrigins) || in_array($origin, CORS_ORIGINS)) {
    header('Access-Control-Allow-Origin: ' . $origin);
} else {
    // For development, you might want to log unmatched origins
    error_log("CORS: Origin not allowed: " . $origin);
}

header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Accept, Origin');

// Handle preflight OPTIONS request
if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header('HTTP/1.1 200 OK');
    exit();
}

/**
 * Database Connection Class
 */
class Database {
    private static $instance = null;
    private $pdo;
    
    private function __construct() {
        try {
            $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ];
            
            $this->pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        } catch (PDOException $e) {
            error_log('Database connection failed: ' . $e->getMessage());
            http_response_code(500);
            echo json_encode(['error' => 'Database connection failed: ' . $e->getMessage()]);
            exit();
        }
    }
    
    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new Database();
        }
        return self::$instance;
    }
    
    public function getConnection() {
        return $this->pdo;
    }
}

/**
 * Utility Functions
 */
function sendJsonResponse($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data);
    exit();
}

function sendErrorResponse($message, $statusCode = 400) {
    sendJsonResponse(['error' => $message], $statusCode);
}

function validateRequired($value, $fieldName) {
    if (empty($value) || (is_string($value) && trim($value) === '')) {
        throw new InvalidArgumentException("\"$fieldName\" is required");
    }
    return is_string($value) ? trim($value) : $value;
}

function parseDate($dateString, $fieldName) {
    $date = DateTime::createFromFormat('Y-m-d\TH:i:s.u\Z', $dateString);
    if (!$date) {
        $date = DateTime::createFromFormat('Y-m-d\TH:i:s\Z', $dateString);
    }
    if (!$date) {
        $date = DateTime::createFromFormat('Y-m-d', $dateString);
    }
    if (!$date) {
        throw new InvalidArgumentException("\"$fieldName\" must be a valid date");
    }
    return $date->format('Y-m-d H:i:s');
}

function validateStatus($status) {
    $validStatuses = ['BACKLOG', 'IN_PROGRESS', 'DONE'];
    if ($status !== null) {
        $normalized = strtoupper(str_replace(' ', '_', trim($status)));
        if (!in_array($normalized, $validStatuses)) {
            throw new InvalidArgumentException('"status" is invalid');
        }
        return $normalized;
    }
    return 'BACKLOG';
}

function validatePriority($priority) {
    $validPriorities = ['LOW', 'MEDIUM', 'HIGH'];
    if ($priority !== null) {
        $normalized = strtoupper(str_replace(' ', '_', trim($priority)));
        if (!in_array($normalized, $validPriorities)) {
            throw new InvalidArgumentException('"priority" is invalid');
        }
        return $normalized;
    }
    return 'MEDIUM';
}

function generateUUID() {
    // Generate a simple, clean ID for better user experience
    return 'item_' . time() . '_' . bin2hex(random_bytes(4));
}

function getJsonInput() {
    $input = file_get_contents('php://input');
    return json_decode($input, true) ?? [];
}

function getCurrentTimestamp() {
    return date('Y-m-d H:i:s');
}

/**
 * Debug CORS - useful for troubleshooting
 * Remove or comment out in production
 */
function debugCORS() {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? 'No origin header';
    $method = $_SERVER['REQUEST_METHOD'] ?? 'No method';
    $headers = $_SERVER['HTTP_ACCESS_CONTROL_REQUEST_HEADERS'] ?? 'No headers requested';
    
    error_log("CORS Debug - Origin: $origin, Method: $method, Headers: $headers");
    
    // Only use this for debugging - remove in production
    if (isset($_GET['debug_cors'])) {
        echo json_encode([
            'origin' => $origin,
            'method' => $method,
            'headers' => $headers,
            'allowed_origins' => CORS_ORIGINS
        ]);
        exit;
    }
}