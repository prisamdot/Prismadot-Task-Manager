<?php
/**
 * Task Model - Handles all task-related database operations
 */

require_once 'config.php';

class Task {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }
    
    /**
     * Get all tasks with optional filtering and sorting
     */
    public function getAll($filters = []) {
        $where = [];
        $params = [];
        
        // Filter by assignee
        if (!empty($filters['assigneeId']) && $filters['assigneeId'] !== 'all') {
            $where[] = "assignee_id = ?";
            $params[] = $filters['assigneeId'];
        }
        
        // Filter by project
        if (!empty($filters['projectId']) && $filters['projectId'] !== 'all') {
            $where[] = "project_id = ?";
            $params[] = $filters['projectId'];
        }
        
        // Search in title
        if (!empty($filters['search'])) {
            $where[] = "title LIKE ?";
            $params[] = '%' . $filters['search'] . '%';
        }
        
        $sql = "SELECT * FROM tasks";
        if (!empty($where)) {
            $sql .= " WHERE " . implode(" AND ", $where);
        }
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        $tasks = $stmt->fetchAll();
        
        // If no tasks, return empty array
        if (empty($tasks)) {
            return [];
        }
        
        // Sort tasks
        $sortBy = $filters['sort'] ?? 'priority';
        
        usort($tasks, function($a, $b) use ($sortBy) {
            switch ($sortBy) {
                case 'dueDate':
                    return strtotime($a['due_date']) - strtotime($b['due_date']);
                case 'creationDate':
                    return strtotime($b['creation_date']) - strtotime($a['creation_date']);
                case 'priority':
                default:
                    $priorityOrder = ['HIGH' => 0, 'MEDIUM' => 1, 'LOW' => 2];
                    return $priorityOrder[$a['priority']] - $priorityOrder[$b['priority']];
            }
        });
        
        return $tasks;
    }
    
    /**
     * Get task by ID
     */
    public function getById($id) {
        $stmt = $this->db->prepare("SELECT * FROM tasks WHERE id = ?");
        $stmt->execute([$id]);
        return $stmt->fetch();
    }
    
    /**
     * Create a new task
     */
    public function create($data) {
        // Validate required fields
        $title = validateRequired($data['title'], 'title');
        $dueDate = parseDate($data['dueDate'], 'dueDate');
        $assigneeId = validateRequired($data['assigneeId'], 'assigneeId');
        $projectId = validateRequired($data['projectId'], 'projectId');
        
        // Validate relationships exist
        $this->validateRelations($assigneeId, $projectId);
        
        $sql = "INSERT INTO tasks (id, title, description, due_date, status, priority, assignee_id, project_id, creation_date) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
        
        $stmt = $this->db->prepare($sql);
        
        $id = generateUUID();
        $description = $data['description'] ?? '';
        $status = validateStatus($data['status'] ?? null);
        $priority = validatePriority($data['priority'] ?? null);
        $creationDate = getCurrentTimestamp();
        
        $stmt->execute([
            $id, $title, $description, $dueDate, $status, $priority, 
            $assigneeId, $projectId, $creationDate
        ]);
        
        return $this->getById($id);
    }
    
    /**
     * Update task (full update)
     */
    public function update($id, $data) {
        // Check if task exists
        if (!$this->getById($id)) {
            return false;
        }
        
        // Validate required fields
        $title = validateRequired($data['title'], 'title');
        $dueDate = parseDate($data['dueDate'], 'dueDate');
        $assigneeId = validateRequired($data['assigneeId'], 'assigneeId');
        $projectId = validateRequired($data['projectId'], 'projectId');
        
        // Validate relationships exist
        $this->validateRelations($assigneeId, $projectId);
        
        $sql = "UPDATE tasks SET title = ?, description = ?, due_date = ?, status = ?, 
                priority = ?, assignee_id = ?, project_id = ? WHERE id = ?";
        
        $stmt = $this->db->prepare($sql);
        
        $description = $data['description'] ?? '';
        $status = validateStatus($data['status'] ?? null);
        $priority = validatePriority($data['priority'] ?? null);
        
        $stmt->execute([
            $title, $description, $dueDate, $status, $priority, 
            $assigneeId, $projectId, $id
        ]);
        
        return $this->getById($id);
    }
    
    /**
     * Partial update task (PATCH)
     */
    public function partialUpdate($id, $data) {
        // Check if task exists
        $existing = $this->getById($id);
        if (!$existing) {
            return false;
        }
        
        if (empty($data)) {
            throw new InvalidArgumentException('No updates provided');
        }
        
        $updateFields = [];
        $params = [];
        
        if (isset($data['title'])) {
            $updateFields[] = "title = ?";
            $params[] = validateRequired($data['title'], 'title');
        }
        
        if (isset($data['description'])) {
            $updateFields[] = "description = ?";
            $params[] = $data['description'] ?? '';
        }
        
        if (isset($data['dueDate'])) {
            $updateFields[] = "due_date = ?";
            $params[] = parseDate($data['dueDate'], 'dueDate');
        }
        
        if (isset($data['status'])) {
            $updateFields[] = "status = ?";
            $params[] = validateStatus($data['status']);
        }
        
        if (isset($data['priority'])) {
            $updateFields[] = "priority = ?";
            $params[] = validatePriority($data['priority']);
        }
        
        if (isset($data['assigneeId'])) {
            $assigneeId = validateRequired($data['assigneeId'], 'assigneeId');
            $this->validateAssigneeExists($assigneeId);
            $updateFields[] = "assignee_id = ?";
            $params[] = $assigneeId;
        }
        
        if (isset($data['projectId'])) {
            $projectId = validateRequired($data['projectId'], 'projectId');
            $this->validateProjectExists($projectId);
            $updateFields[] = "project_id = ?";
            $params[] = $projectId;
        }
        
        if (empty($updateFields)) {
            throw new InvalidArgumentException('No valid updates provided');
        }
        
        $sql = "UPDATE tasks SET " . implode(", ", $updateFields) . " WHERE id = ?";
        $params[] = $id;
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        
        return $this->getById($id);
    }
    
    /**
     * Delete task
     */
    public function delete($id) {
        // Check if task exists
        if (!$this->getById($id)) {
            return false;
        }
        
        $stmt = $this->db->prepare("DELETE FROM tasks WHERE id = ?");
        return $stmt->execute([$id]);
    }
    
    /**
     * Validate that assignee and project exist
     */
    private function validateRelations($assigneeId, $projectId) {
        $this->validateAssigneeExists($assigneeId);
        $this->validateProjectExists($projectId);
    }
    
    /**
     * Validate that assignee exists
     */
    private function validateAssigneeExists($assigneeId) {
        $stmt = $this->db->prepare("SELECT COUNT(*) FROM users WHERE id = ?");
        $stmt->execute([$assigneeId]);
        $count = $stmt->fetchColumn();
        
        if ($count == 0) {
            throw new InvalidArgumentException('"assigneeId" does not reference a valid user');
        }
    }
    
    /**
     * Validate that project exists
     */
    private function validateProjectExists($projectId) {
        $stmt = $this->db->prepare("SELECT COUNT(*) FROM projects WHERE id = ?");
        $stmt->execute([$projectId]);
        $count = $stmt->fetchColumn();
        
        if ($count == 0) {
            throw new InvalidArgumentException('"projectId" does not reference a valid project');
        }
    }
    
    /**
     * Get tasks by assignee
     */
    public function getByAssignee($assigneeId) {
        $stmt = $this->db->prepare("SELECT * FROM tasks WHERE assignee_id = ? ORDER BY due_date ASC");
        $stmt->execute([$assigneeId]);
        return $stmt->fetchAll();
    }
    
    /**
     * Get tasks by project
     */
    public function getByProject($projectId) {
        $stmt = $this->db->prepare("SELECT * FROM tasks WHERE project_id = ? ORDER BY due_date ASC");
        $stmt->execute([$projectId]);
        return $stmt->fetchAll();
    }
    
    /**
     * Get task statistics
     */
    public function getStatistics() {
        $sql = "SELECT 
                    status,
                    priority,
                    COUNT(*) as count
                FROM tasks 
                GROUP BY status, priority 
                ORDER BY status, priority";
        
        $stmt = $this->db->query($sql);
        return $stmt->fetchAll();
    }
}