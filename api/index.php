<?php
/**
 * Main API Router - Routes all requests to appropriate controllers
 * Prisma Task API - PHP Version for Hostinger Shared Hosting
 */

// Disable output buffering for headers
if (ob_get_level()) {
    ob_end_clean();
}

// CORS Headers - Set these FIRST
$origin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '*';
header('Access-Control-Allow-Origin: ' . $origin);
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS, HEAD');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Accept, Origin, X-CSRF-Token');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Max-Age: 86400');
header('Vary: Origin');

// Handle preflight OPTIONS request BEFORE anything else
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'config.php';
require_once 'models/User.php';
require_once 'models/Project.php';
require_once 'models/Task.php';

/**
 * Simple Router Class
 */
class Router {
    private $routes = [];
    
    public function addRoute($method, $path, $callback) {
        $this->routes[] = [
            'method' => strtoupper($method),
            'path' => $path,
            'callback' => $callback
        ];
    }
    
    public function dispatch() {
        $method = $_SERVER['REQUEST_METHOD'];
        $path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
        
        // Remove script name from path if present
        $scriptName = dirname($_SERVER['SCRIPT_NAME']);
        if ($scriptName !== '/' && strpos($path, $scriptName) === 0) {
            $path = substr($path, strlen($scriptName));
        }
        
        // Remove /api/ prefix if present
        if (strpos($path, '/api/') === 0) {
            $path = substr($path, 5); // Remove '/api/'
        }
        
        // Remove leading slash for matching
        $path = ltrim($path, '/');
        
        foreach ($this->routes as $route) {
            if ($route['method'] === $method && $this->matchPath($route['path'], $path)) {
                $params = $this->extractParams($route['path'], $path);
                try {
                    call_user_func($route['callback'], $params);
                    return;
                } catch (InvalidArgumentException $e) {
                    sendErrorResponse($e->getMessage(), 400);
                } catch (Exception $e) {
                    error_log('API Error: ' . $e->getMessage());
                    sendErrorResponse('Internal server error', 500);
                }
            }
        }
        
        // Route not found
        sendErrorResponse('Route not found', 404);
    }
    
    private function matchPath($routePath, $requestPath) {
        $routeParts = explode('/', ltrim($routePath, '/'));
        $requestParts = explode('/', $requestPath);
        
        if (count($routeParts) !== count($requestParts)) {
            return false;
        }
        
        for ($i = 0; $i < count($routeParts); $i++) {
            if (strpos($routeParts[$i], ':') !== 0 && $routeParts[$i] !== $requestParts[$i]) {
                return false;
            }
        }
        
        return true;
    }
    
    private function extractParams($routePath, $requestPath) {
        $routeParts = explode('/', ltrim($routePath, '/'));
        $requestParts = explode('/', $requestPath);
        $params = [];
        
        for ($i = 0; $i < count($routeParts); $i++) {
            if (strpos($routeParts[$i], ':') === 0) {
                $paramName = substr($routeParts[$i], 1);
                $params[$paramName] = $requestParts[$i];
            }
        }
        
        return $params;
    }
}

// Initialize router
$router = new Router();

/**
 * HEALTH CHECK ENDPOINT
 */
$router->addRoute('GET', 'health', function() {
    try {
        $db = Database::getInstance()->getConnection();
        $stmt = $db->query("SELECT COUNT(*) as user_count FROM users");
        $result = $stmt->fetch();
        
        sendJsonResponse([
            'status' => 'healthy',
            'database' => 'connected',
            'users_count' => $result['user_count'],
            'timestamp' => date('Y-m-d H:i:s')
        ]);
    } catch (Exception $e) {
        sendJsonResponse([
            'status' => 'error',
            'database' => 'disconnected',
            'error' => $e->getMessage(),
            'timestamp' => date('Y-m-d H:i:s')
        ], 500);
    }
});

/**
 * AUTHENTICATION ENDPOINTS
 */
$router->addRoute('POST', 'auth/login', function() {
    try {
        $data = getJsonInput();
        
        // Log the login attempt for debugging
        error_log("Login attempt for username: " . ($data['username'] ?? 'empty'));
        
        if (empty($data['username']) || empty($data['password'])) {
            sendErrorResponse('Username and password are required', 400);
        }
        
        $userModel = new User();
        $user = $userModel->authenticate($data['username'], $data['password']);
        
        if (!$user) {
            error_log("Authentication failed for username: " . $data['username']);
            sendErrorResponse('Invalid username or password', 401);
        }
        
        error_log("Authentication successful for username: " . $data['username']);
        sendJsonResponse([
            'success' => true,
            'user' => $user,
            'message' => 'Login successful'
        ]);
    } catch (Exception $e) {
        error_log("Login error: " . $e->getMessage());
        sendErrorResponse('Internal server error: ' . $e->getMessage(), 500);
    }
});

/**
 * SETUP ENDPOINT - Create default user (remove in production)
 */
$router->addRoute('POST', 'setup/create-user', function() {
    try {
        $userModel = new User();
        
        // Check if nilesh user already exists
        $existingUser = $userModel->getByUsername('nilesh');
        if ($existingUser) {
            sendJsonResponse([
                'message' => 'User nilesh already exists',
                'user' => $existingUser
            ]);
            return;
        }
        
        // Create nilesh user
        $userData = [
            'username' => 'nilesh',
            'password' => 'password123', // Default password
            'name' => 'Nilesh',
            'avatar_url' => 'https://i.pravatar.cc/150?u=nilesh',
            'role' => 'ADMIN'
        ];
        
        $user = $userModel->create($userData);
        sendJsonResponse([
            'message' => 'User nilesh created successfully',
            'user' => $user,
            'note' => 'Default password is: password123'
        ], 201);
        
    } catch (Exception $e) {
        error_log("Setup error: " . $e->getMessage());
        sendErrorResponse('Setup error: ' . $e->getMessage(), 500);
    }
});

/**
 * USER ENDPOINTS
 */
$router->addRoute('GET', 'users', function() {
    $userModel = new User();
    $users = $userModel->getAll();
    sendJsonResponse($users);
});

$router->addRoute('POST', 'users', function() {
    $data = getJsonInput();
    $userModel = new User();
    $user = $userModel->create($data);
    sendJsonResponse($user, 201);
});

$router->addRoute('PUT', 'users/:id', function($params) {
    $data = getJsonInput();
    $userModel = new User();
    $user = $userModel->update($params['id'], $data);
    
    if (!$user) {
        sendErrorResponse('User not found', 404);
    }
    
    sendJsonResponse($user);
});

$router->addRoute('DELETE', 'users/:id', function($params) {
    $userModel = new User();
    $success = $userModel->delete($params['id']);
    
    if (!$success) {
        sendErrorResponse('User not found', 404);
    }
    
    http_response_code(204);
    exit();
});

/**
 * PROJECT ENDPOINTS
 */
$router->addRoute('GET', 'projects', function() {
    $projectModel = new Project();
    $projects = $projectModel->getAll();
    sendJsonResponse($projects);
});

$router->addRoute('POST', 'projects', function() {
    $data = getJsonInput();
    $projectModel = new Project();
    $project = $projectModel->create($data);
    sendJsonResponse($project, 201);
});

$router->addRoute('PUT', 'projects/:id', function($params) {
    $data = getJsonInput();
    $projectModel = new Project();
    $project = $projectModel->update($params['id'], $data);
    
    if (!$project) {
        sendErrorResponse('Project not found', 404);
    }
    
    sendJsonResponse($project);
});

$router->addRoute('DELETE', 'projects/:id', function($params) {
    $projectModel = new Project();
    $success = $projectModel->delete($params['id']);
    
    if (!$success) {
        sendErrorResponse('Project not found', 404);
    }
    
    http_response_code(204);
    exit();
});

/**
 * TASK ENDPOINTS
 */
$router->addRoute('GET', 'tasks', function() {
    $filters = [
        'assigneeId' => $_GET['assigneeId'] ?? null,
        'projectId' => $_GET['projectId'] ?? null,
        'search' => $_GET['search'] ?? null,
        'sort' => $_GET['sort'] ?? 'priority'
    ];
    
    $taskModel = new Task();
    $tasks = $taskModel->getAll($filters);
    sendJsonResponse($tasks);
});

$router->addRoute('POST', 'tasks', function() {
    $data = getJsonInput();
    $taskModel = new Task();
    $task = $taskModel->create($data);
    sendJsonResponse($task, 201);
});

$router->addRoute('PUT', 'tasks/:id', function($params) {
    $data = getJsonInput();
    $taskModel = new Task();
    $task = $taskModel->update($params['id'], $data);
    
    if (!$task) {
        sendErrorResponse('Task not found', 404);
    }
    
    sendJsonResponse($task);
});

$router->addRoute('PATCH', 'tasks/:id', function($params) {
    $data = getJsonInput();
    $taskModel = new Task();
    $task = $taskModel->partialUpdate($params['id'], $data);
    
    if (!$task) {
        sendErrorResponse('Task not found', 404);
    }
    
    sendJsonResponse($task);
});

$router->addRoute('DELETE', 'tasks/:id', function($params) {
    $taskModel = new Task();
    $success = $taskModel->delete($params['id']);
    
    if (!$success) {
        sendErrorResponse('Task not found', 404);
    }
    
    http_response_code(204);
    exit();
});

// Dispatch the request
$router->dispatch();