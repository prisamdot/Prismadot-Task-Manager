# Task Manager Docker Setup

This repository contains a full-stack Task Manager application with:
- **Backend**: PHP API with MySQL database
- **Frontend**: React application built with Vite

## Quick Start

### Prerequisites
- Docker and Docker Compose installed on your system

### Running the Application

1. **Clone and navigate to the project directory**
   ```bash
   cd "Task Manager"
   ```

2. **Start the application with Docker Compose**
   ```bash
   docker-compose up -d
   ```

3. **Access the application**
   - **Frontend + Backend**: http://localhost:8080
   - **MySQL Database**: localhost:3307
   - **API Health Check**: http://localhost:8080/api/health

### Initial Setup

After starting the containers, create a default user:

```bash
# Create default user (nilesh/password123)
curl -X POST http://localhost:8080/api/setup/create-user
```

### Stopping the Application

```bash
docker-compose down
```

To also remove the database data:
```bash
docker-compose down -v
```

## Development

### Ports Used
- **8080**: Task Manager Application (Frontend + Backend)
- **3307**: MySQL Database

### Database Credentials
- **Host**: localhost:3307
- **Database**: task_manager_db
- **Username**: taskuser
- **Password**: taskpass123

### Environment Variables
The application uses the following environment variables (configured in docker-compose.yml):
- `DB_HOST=mysql`
- `DB_NAME=task_manager_db`
- `DB_USER=taskuser`
- `DB_PASS=taskpass123`

## Architecture

The Docker setup uses a multi-stage build:

1. **Frontend Build Stage**: Builds the React application using Node.js
2. **Backend Stage**: Serves both the API and frontend using Apache + PHP

The frontend is served as static files from `/public/` and API requests are routed to `/api/` endpoints.

## Troubleshooting

### Check container status
```bash
docker-compose ps
```

### View logs
```bash
# All services
docker-compose logs

# Specific service
docker-compose logs taskmanager
docker-compose logs mysql
```

### Restart services
```bash
docker-compose restart
```

### Database connection issues
If you see database connection errors, wait a few moments for MySQL to fully initialize, then restart the application container:

```bash
docker-compose restart taskmanager
```