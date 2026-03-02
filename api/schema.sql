-- MySQL Schema for Prisma Task API
-- Run this script to create the required database structure

-- Create database (uncomment if needed)
-- CREATE DATABASE prisma_task_api CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE prisma_task_api;

-- Drop existing tables in correct order (to handle foreign key constraints)
DROP TABLE IF EXISTS tasks;
DROP TABLE IF EXISTS projects;
DROP TABLE IF EXISTS users;

-- Users table
CREATE TABLE `users` (
    `id` VARCHAR(255) PRIMARY KEY,
    `username` VARCHAR(100) NOT NULL UNIQUE,
    `password` VARCHAR(255) NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `avatar_url` VARCHAR(500) NOT NULL DEFAULT '',
    `role` ENUM('ADMIN', 'MEMBER') NOT NULL DEFAULT 'MEMBER',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Projects table
CREATE TABLE projects (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tasks table
CREATE TABLE tasks (
    id VARCHAR(255) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    due_date DATETIME NOT NULL,
    creation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('BACKLOG', 'IN_PROGRESS', 'DONE') NOT NULL DEFAULT 'BACKLOG',
    priority ENUM('LOW', 'MEDIUM', 'HIGH') NOT NULL DEFAULT 'MEDIUM',
    assignee_id VARCHAR(255) NOT NULL,
    project_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (assignee_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    
    INDEX idx_assignee_id (assignee_id),
    INDEX idx_project_id (project_id),
    INDEX idx_status (status),
    INDEX idx_priority (priority),
    INDEX idx_due_date (due_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample data (from original Prisma seed)
-- Password hash: bcrypt hash of "password" = $2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi
INSERT INTO users (id, username, password, `name`, avatar_url, role) VALUES 
('user-1', 'admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Alex Johnson', 'https://i.pravatar.cc/150?u=user-1', 'ADMIN');

INSERT INTO users (id, username, password, `name`, avatar_url, role) VALUES 
('user-2', 'maria', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Maria Garcia', 'https://i.pravatar.cc/150?u=user-2', 'MEMBER');

INSERT INTO users (id, username, password, `name`, avatar_url, role) VALUES 
('user-3', 'james', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'James Smith', 'https://i.pravatar.cc/150?u=user-3', 'MEMBER');

INSERT INTO users (id, username, password, `name`, avatar_url, role) VALUES 
('user-4', 'priya', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Priya Patel', 'https://i.pravatar.cc/150?u=user-4', 'MEMBER');

INSERT INTO users (id, username, password, `name`, avatar_url, role) VALUES 
('user-5', 'nilesh', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Nilesh', 'https://i.pravatar.cc/150?u=nilesh', 'ADMIN');

INSERT INTO projects (id, name) VALUES 
('proj-1', 'Phoenix Project'),
('proj-2', 'Orion Initiative'),
('proj-3', 'Vega Platform');

INSERT INTO tasks (id, title, description, due_date, creation_date, status, priority, assignee_id, project_id) VALUES 
('task-1', 'Design login page UI', 'Create a high-fidelity mock-up of the login page, incorporating the new branding guidelines. Ensure all states (default, hover, error) are covered.', '2025-11-21 23:59:59', '2025-11-13 00:00:00', 'IN_PROGRESS', 'HIGH', 'user-1', 'proj-1'),
('task-2', 'Develop authentication API endpoint', 'Build the backend API endpoint for user authentication using JWT. It should handle registration and login.', '2025-11-23 23:59:59', '2025-11-14 00:00:00', 'BACKLOG', 'HIGH', 'user-2', 'proj-1'),
('task-3', 'Setup CI/CD pipeline', 'Configure the continuous integration and deployment pipeline on GitHub Actions to automate builds and deployments.', '2025-11-25 23:59:59', '2025-11-15 00:00:00', 'BACKLOG', 'MEDIUM', 'user-3', 'proj-3'),
('task-4', 'Fix responsive layout bug on dashboard', 'The sidebar on the dashboard is not collapsing correctly on mobile devices. Investigate and apply a fix.', '2025-11-19 23:59:59', '2025-11-16 00:00:00', 'IN_PROGRESS', 'HIGH', 'user-1', 'proj-2'),
('task-5', 'Write end-to-end tests for user flow', 'Use Cypress to write E2E tests covering the entire user flow from registration to creating a new task.', '2025-11-28 23:59:59', '2025-11-17 00:00:00', 'BACKLOG', 'LOW', 'user-4', 'proj-2'),
('task-6', 'Deploy database schema updates', 'Run the migration scripts to update the production database schema to version 2.1.', '2025-11-16 23:59:59', '2025-11-11 00:00:00', 'DONE', 'MEDIUM', 'user-3', 'proj-3'),
('task-7', 'User profile page implementation', 'Implement the user profile page where users can update their personal information and preferences.', '2025-11-24 23:59:59', '2025-11-18 00:00:00', 'IN_PROGRESS', 'MEDIUM', 'user-2', 'proj-1');