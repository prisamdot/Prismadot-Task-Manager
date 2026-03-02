<?php
/**
 * User Model - Handles all user-related database operations
 */

require_once 'config.php';

class User {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }
    
    /**
     * Get all users ordered by name
     */
    public function getAll() {
        $stmt = $this->db->query("SELECT id, username, name, avatar_url, role, created_at, updated_at FROM users ORDER BY name ASC");
        return $stmt->fetchAll();
    }
    
    /**
     * Get user by ID
     */
    public function getById($id) {
        $stmt = $this->db->prepare("SELECT id, username, name, avatar_url, role, created_at, updated_at FROM users WHERE id = ?");
        $stmt->execute([$id]);
        return $stmt->fetch();
    }
    
    /**
     * Create a new user
     */
    public function create($data) {
        $sql = "INSERT INTO users (id, username, password, name, avatar_url, role) VALUES (?, ?, ?, ?, ?, ?)";
        $stmt = $this->db->prepare($sql);
        
        $id = generateUUID();
        $username = validateRequired($data['username'], 'username');
        $password = validateRequired($data['password'], 'password');
        $name = validateRequired($data['name'], 'name');
        $avatarUrl = $data['avatar_url'] ?? '';
        $role = $data['role'] ?? 'MEMBER';
        
        // Hash password
        $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
        
        // Check if username already exists
        if ($this->getByUsername($username)) {
            throw new InvalidArgumentException('Username already exists');
        }
        
        $stmt->execute([$id, $username, $hashedPassword, $name, $avatarUrl, $role]);
        
        return $this->getById($id);
    }
    
    /**
     * Update user
     */
    public function update($id, $data) {
        // Check if user exists
        if (!$this->getById($id)) {
            return false;
        }
        
        $fields = [];
        $values = [];
        
        if (isset($data['name'])) {
            $fields[] = 'name = ?';
            $values[] = validateRequired($data['name'], 'name');
        }
        
        if (isset($data['username'])) {
            $username = validateRequired($data['username'], 'username');
            $existing = $this->getByUsername($username);
            if ($existing && $existing['id'] !== $id) {
                throw new InvalidArgumentException('Username already exists');
            }
            $fields[] = 'username = ?';
            $values[] = $username;
        }
        
        if (isset($data['password']) && !empty($data['password'])) {
            $fields[] = 'password = ?';
            $values[] = password_hash($data['password'], PASSWORD_DEFAULT);
        }
        
        if (isset($data['avatar_url'])) {
            $fields[] = 'avatar_url = ?';
            $values[] = $data['avatar_url'];
        }
        
        if (isset($data['role'])) {
            $fields[] = 'role = ?';
            $values[] = $data['role'];
        }
        
        if (empty($fields)) {
            return $this->getById($id);
        }
        
        $sql = "UPDATE users SET " . implode(', ', $fields) . " WHERE id = ?";
        $values[] = $id;
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute($values);
        
        return $this->getById($id);
    }
    
    /**
     * Delete user
     */
    public function delete($id) {
        // Check if user exists
        if (!$this->getById($id)) {
            return false;
        }
        
        $stmt = $this->db->prepare("DELETE FROM users WHERE id = ?");
        return $stmt->execute([$id]);
    }
    
    /**
     * Check if user exists
     */
    public function exists($id) {
        return $this->getById($id) !== false;
    }
    
    /**
     * Authenticate user with username and password
     */
    public function authenticate($username, $password) {
        try {
            $stmt = $this->db->prepare("SELECT * FROM users WHERE username = ?");
            $stmt->execute([$username]);
            $user = $stmt->fetch();
            
            error_log("User lookup for username '$username': " . ($user ? 'found' : 'not found'));
            
            if ($user) {
                error_log("Password verification for username '$username': " . (password_verify($password, $user['password']) ? 'success' : 'failed'));
                
                if (password_verify($password, $user['password'])) {
                    // Remove password from response
                    unset($user['password']);
                    return $user;
                }
            }
            
            return false;
        } catch (PDOException $e) {
            error_log("Database error in authenticate: " . $e->getMessage());
            throw new Exception("Authentication database error");
        }
    }
    
    /**
     * Get user by username
     */
    public function getByUsername($username) {
        $stmt = $this->db->prepare("SELECT * FROM users WHERE username = ?");
        $stmt->execute([$username]);
        $user = $stmt->fetch();
        
        if ($user) {
            unset($user['password']);
        }
        
        return $user;
    }
}