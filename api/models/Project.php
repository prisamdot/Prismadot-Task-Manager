<?php
/**
 * Project Model - Handles all project-related database operations
 */

require_once 'config.php';

class Project {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }
    
    /**
     * Get all projects ordered by name
     */
    public function getAll() {
        try {
            $stmt = $this->db->query("SELECT * FROM projects ORDER BY name ASC");
            $result = $stmt->fetchAll();
            return $result ? $result : [];
        } catch (PDOException $e) {
            error_log('Project getAll error: ' . $e->getMessage());
            return [];
        } catch (Exception $e) {
            error_log('Project getAll exception: ' . $e->getMessage());
            return [];
        }
    }
    
    /**
     * Get project by ID
     */
    public function getById($id) {
        $stmt = $this->db->prepare("SELECT * FROM projects WHERE id = ?");
        $stmt->execute([$id]);
        return $stmt->fetch();
    }
    
    /**
     * Create a new project
     */
    public function create($data) {
        $sql = "INSERT INTO projects (id, name) VALUES (?, ?)";
        $stmt = $this->db->prepare($sql);
        
        $id = generateUUID();
        $name = validateRequired($data['name'], 'name');
        
        $stmt->execute([$id, $name]);
        
        return $this->getById($id);
    }
    
    /**
     * Update project
     */
    public function update($id, $data) {
        // Check if project exists
        if (!$this->getById($id)) {
            return false;
        }
        
        $sql = "UPDATE projects SET name = ? WHERE id = ?";
        $stmt = $this->db->prepare($sql);
        
        $name = validateRequired($data['name'], 'name');
        
        $stmt->execute([$name, $id]);
        
        return $this->getById($id);
    }
    
    /**
     * Delete project and all associated tasks
     */
    public function delete($id) {
        // Check if project exists
        if (!$this->getById($id)) {
            return false;
        }
        
        // Start transaction to ensure data consistency
        $this->db->beginTransaction();
        
        try {
            // Delete all tasks in this project first
            $stmt = $this->db->prepare("DELETE FROM tasks WHERE project_id = ?");
            $stmt->execute([$id]);
            
            // Then delete the project
            $stmt = $this->db->prepare("DELETE FROM projects WHERE id = ?");
            $stmt->execute([$id]);
            
            $this->db->commit();
            return true;
        } catch (Exception $e) {
            $this->db->rollback();
            return false;
        }
    }
    
    /**
     * Check if project exists
     */
    public function exists($id) {
        return $this->getById($id) !== false;
    }
    
    /**
     * Get project with task count
     */
    public function getWithTaskCount() {
        $sql = "SELECT p.*, COUNT(t.id) as task_count 
                FROM projects p 
                LEFT JOIN tasks t ON p.id = t.project_id 
                GROUP BY p.id 
                ORDER BY p.name ASC";
        
        $stmt = $this->db->query($sql);
        return $stmt->fetchAll();
    }
}