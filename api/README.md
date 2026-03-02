# Prisma Task API - PHP Version

A complete PHP backend API for task management, converted from Node.js/TypeScript/Prisma to work on Hostinger shared hosting.

## Features

- ✅ Pure PHP 7.4+ compatible (no Composer or frameworks required)
- ✅ MySQL database with PDO
- ✅ RESTful API endpoints
- ✅ CORS enabled for frontend integration
- ✅ Input validation and error handling
- ✅ Transaction support for data consistency
- ✅ Clean MVC architecture

## API Endpoints

### Health Check
- `GET /health` - API health status

### Users
- `GET /users` - List all users
- `GET /users/{id}` - Get user by ID
- `POST /users` - Create new user
- `PUT /users/{id}` - Update user
- `DELETE /users/{id}` - Delete user

### Projects
- `GET /projects` - List all projects
- `GET /projects/{id}` - Get project by ID
- `POST /projects` - Create new project
- `PUT /projects/{id}` - Update project
- `DELETE /projects/{id}` - Delete project (and all tasks)

### Tasks
- `GET /tasks` - List all tasks (with filtering and sorting)
- `GET /tasks/{id}` - Get task by ID
- `POST /tasks` - Create new task
- `PUT /tasks/{id}` - Update task (full update)
- `PATCH /tasks/{id}` - Update task (partial update)
- `DELETE /tasks/{id}` - Delete task

### Query Parameters for Tasks
- `assigneeId` - Filter by user ID
- `projectId` - Filter by project ID  
- `search` - Search in task titles
- `sort` - Sort by: priority (default), dueDate, creationDate

## Installation on Hostinger

### Step 1: Database Setup
1. Create a MySQL database in your Hostinger control panel
2. Note your database credentials (host, name, username, password)

### Step 2: Upload Files
1. Upload all files from the `Prisma-task-php` folder to your domain's public folder
2. Edit `config.php` and update the database configuration:

```php
define('DB_HOST', 'your_mysql_host');
define('DB_NAME', 'your_database_name');
define('DB_USER', 'your_username');
define('DB_PASS', 'your_password');
```

### Step 3: Initialize Database
1. Visit `https://yourdomain.com/install.php` in your browser
2. This will create all required tables and sample data
3. Delete `install.php` after successful installation

### Step 4: Configure URL Rewriting (Optional)
Add this `.htaccess` file to enable clean URLs:

```apache
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ index.php [QSA,L]
```

## File Structure

```
Prisma-task-php/
├── index.php              # Main API router
├── config.php             # Database config and utilities
├── schema.sql             # MySQL database schema
├── install.php            # Database setup script
├── README.md              # This file
└── models/
    ├── User.php           # User model
    ├── Project.php        # Project model
    └── Task.php           # Task model
```

## Configuration

### CORS Origins
Update the `CORS_ORIGINS` array in `config.php` to include your frontend domains:

```php
define('CORS_ORIGINS', [
    'https://yourdomain.com',
    'https://app.yourdomain.com',
    // Add your domains here
]);
```

### Error Reporting
For production, ensure error reporting is disabled in `config.php`:

```php
error_reporting(E_ALL);
ini_set('display_errors', 0); // Set to 0 for production
```

## Usage Examples

### Create a Task
```bash
curl -X POST https://yourdomain.com/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "New Task",
    "description": "Task description",
    "dueDate": "2024-12-31T23:59:59Z",
    "priority": "HIGH",
    "status": "BACKLOG",
    "assigneeId": "user-1",
    "projectId": "project-1"
  }'
```

### List Tasks with Filters
```bash
# Get tasks for specific user and project
curl "https://yourdomain.com/tasks?assigneeId=user-1&projectId=project-1&sort=dueDate"

# Search tasks
curl "https://yourdomain.com/tasks?search=design&sort=priority"
```

### Update Task (Partial)
```bash
curl -X PATCH https://yourdomain.com/tasks/task-1 \
  -H "Content-Type: application/json" \
  -d '{"status": "IN_PROGRESS", "priority": "HIGH"}'
```

## Data Models

### User
- `id` (string, UUID)
- `name` (string, required)
- `avatar_url` (string, optional)
- `role` (enum: ADMIN, MEMBER)

### Project
- `id` (string, UUID)
- `name` (string, required)

### Task
- `id` (string, UUID)
- `title` (string, required)
- `description` (text, optional)
- `due_date` (datetime, required)
- `creation_date` (timestamp, auto)
- `status` (enum: BACKLOG, IN_PROGRESS, DONE)
- `priority` (enum: LOW, MEDIUM, HIGH)
- `assignee_id` (string, foreign key)
- `project_id` (string, foreign key)

## Security Features

- ✅ SQL injection prevention with prepared statements
- ✅ Input validation and sanitization
- ✅ CORS configuration
- ✅ Error handling without exposing sensitive data
- ✅ Transaction support for data consistency

## Troubleshooting

### Database Connection Issues
1. Verify database credentials in `config.php`
2. Check if MySQL extension is enabled: `php -m | grep pdo_mysql`
3. Ensure database exists and user has proper permissions

### CORS Issues
1. Add your frontend domain to `CORS_ORIGINS` in `config.php`
2. Check browser console for CORS errors
3. Verify preflight OPTIONS requests are handled

### URL Rewriting
If clean URLs don't work, you can still use the API with:
- `https://yourdomain.com/index.php/tasks`
- `https://yourdomain.com/index.php/users`

## Support

This PHP backend maintains 100% API compatibility with your original Node.js version. All endpoints, request/response formats, validation rules, and behavior are preserved.

For issues or questions, check:
1. Database connection and credentials
2. PHP error logs in your hosting control panel
3. Browser network tab for request/response details