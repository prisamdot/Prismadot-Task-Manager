<?php
/**
 * Database Installation Script
 * Run this file once to set up the database schema and sample data
 */

require_once 'config.php';

try {
    $db = Database::getInstance()->getConnection();
    
    echo "<h1>Prisma Task API - Database Setup</h1>\n";
    
    // Read and execute schema
    $schema = file_get_contents('schema.sql');
    $statements = explode(';', $schema);
    
    foreach ($statements as $statement) {
        $statement = trim($statement);
        if (!empty($statement) && !preg_match('/^--/', $statement)) {
            try {
                $db->exec($statement);
                echo "<p>✓ Executed: " . substr($statement, 0, 50) . "...</p>\n";
            } catch (PDOException $e) {
                echo "<p>⚠ Warning: " . $e->getMessage() . "</p>\n";
            }
        }
    }
    
    echo "<h2>Database setup completed successfully!</h2>\n";
    echo "<p>You can now use your API endpoints:</p>\n";
    echo "<ul>\n";
    echo "<li>GET /health - Health check</li>\n";
    echo "<li>GET /users - List all users</li>\n";
    echo "<li>GET /projects - List all projects</li>\n";
    echo "<li>GET /tasks - List all tasks</li>\n";
    echo "</ul>\n";
    
} catch (Exception $e) {
    echo "<h2>Error setting up database:</h2>\n";
    echo "<p>" . $e->getMessage() . "</p>\n";
    echo "<p>Please check your database configuration in config.php</p>\n";
}