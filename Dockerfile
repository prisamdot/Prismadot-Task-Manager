# Multi-stage Dockerfile for Task Manager Application
# Backend: PHP with Apache
# Frontend: React with Vite

# Frontend Build Stage
FROM node:18-alpine AS frontend-builder

WORKDIR /app/frontend

# Copy package files
COPY prisma-task-ui/package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY prisma-task-ui/ ./

# Copy Docker-specific environment file and Vite config
COPY prisma-task-ui/.env.docker ./.env
COPY prisma-task-ui/vite.config.docker.ts ./vite.config.ts

# Copy Docker-specific API config
COPY prisma-task-ui/config/api.docker.ts ./config/api.ts

# Build the React application
RUN npm run build

# Backend Stage
FROM php:8.1-apache AS backend

# Install required PHP extensions
RUN apt-get update && apt-get install -y \
    libzip-dev \
    zip \
    unzip \
    && docker-php-ext-install pdo pdo_mysql zip \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Enable Apache modules
RUN a2enmod rewrite headers

# Copy PHP source code to Apache document root
COPY api/ /var/www/html/

# Copy built frontend files to serve them statically
COPY --from=frontend-builder /app/frontend/dist /var/www/html/public

# Set the DocumentRoot to serve frontend files by default
RUN sed -i 's|DocumentRoot /var/www/html|DocumentRoot /var/www/html/public|' /etc/apache2/sites-available/000-default.conf

# Create Apache configuration for the application
RUN echo '<Directory /var/www/html/public/>\n\
    Options Indexes FollowSymLinks\n\
    AllowOverride All\n\
    Require all granted\n\
    \n\
    RewriteEngine On\n\
    # Serve existing files directly\n\
    RewriteCond %{REQUEST_FILENAME} -f [OR]\n\
    RewriteCond %{REQUEST_FILENAME} -d\n\
    RewriteRule . - [L]\n\
    \n\
    # Handle React Router (all non-existing files go to index.html)\n\
    RewriteRule . /index.html [L]\n\
</Directory>\n\
\n\
<Directory /var/www/html/>\n\
    Options Indexes FollowSymLinks\n\
    AllowOverride All\n\
    Require all granted\n\
</Directory>\n\
\n\
# API Routes - Alias to handle /api requests\n\
Alias /api /var/www/html/index.php' > /etc/apache2/conf-available/taskmanager.conf

RUN a2enconf taskmanager

# Create .htaccess in public directory for frontend routing
RUN echo 'RewriteEngine On\n\
# Serve existing files directly\n\
RewriteCond %{REQUEST_FILENAME} -f [OR]\n\
RewriteCond %{REQUEST_FILENAME} -d\n\
RewriteRule . - [L]\n\
\n\
# Handle React Router - all other requests go to index.html\n\
RewriteRule . /index.html [L]' > /var/www/html/public/.htaccess

# Create .htaccess in root for API routing
RUN echo 'RewriteEngine On\n\
# Handle API routes\n\
RewriteCond %{REQUEST_URI} ^/api/\n\
RewriteRule ^api/(.*)$ /index.php [L,QSA]' > /var/www/html/.htaccess

# Set proper permissions
RUN chown -R www-data:www-data /var/www/html \
    && chmod -R 755 /var/www/html

# Expose port 8080 for the backend
EXPOSE 8080

# Configure Apache to use port 8080
RUN sed -i 's/Listen 80/Listen 8080/' /etc/apache2/ports.conf
RUN sed -i 's/<VirtualHost \*:80>/<VirtualHost *:8080>/' /etc/apache2/sites-available/000-default.conf

# Start Apache
CMD ["apache2-foreground"]