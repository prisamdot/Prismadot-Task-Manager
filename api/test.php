<?php
/**
 * Simple Diagnostic Script
 * Check if PHP, database, and basic API functionality are working
 */

// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

echo "<h1>API Diagnostic Page</h1>\n";

// Test 1: Basic PHP
echo "<h2>1. PHP Test</h2>\n";
echo "<p>✓ PHP is working! Version: " . phpversion() . "</p>\n";

// Test 2: Include config
echo "<h2>2. Config Test</h2>\n";
try {
    require_once 'config.php';
    echo "<p>✓ Config loaded successfully</p>\n";
} catch (Exception $e) {
    echo "<p>✗ Config error: " . $e->getMessage() . "</p>\n";
    exit;
}

// Test 3: Database connection
echo "<h2>3. Database Test</h2>\n";
try {
    $db = Database::getInstance()->getConnection();
    echo "<p>✓ Database connected successfully</p>\n";
    
    // Test if tables exist
    $stmt = $db->query("SHOW TABLES");
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    if (empty($tables)) {
        echo "<p>⚠ No tables found. You need to run <a href='install.php'>install.php</a></p>\n";
    } else {
        echo "<p>✓ Tables found: " . implode(', ', $tables) . "</p>\n";
        
        // Check users table
        if (in_array('users', $tables)) {
            $stmt = $db->query("SELECT COUNT(*) as count FROM users");
            $count = $stmt->fetch()['count'];
            echo "<p>✓ Users table has {$count} records</p>\n";
            
            if ($count > 0) {
                $stmt = $db->query("SELECT username FROM users LIMIT 5");
                $users = $stmt->fetchAll(PDO::FETCH_COLUMN);
                echo "<p>Sample users: " . implode(', ', $users) . "</p>\n";
            }
        }
    }
    
} catch (Exception $e) {
    echo "<p>✗ Database error: " . $e->getMessage() . "</p>\n";
}

// Test 4: Check if nilesh user exists
echo "<h2>4. User Check</h2>\n";
try {
    require_once 'models/User.php';
    $userModel = new User();
    $nileshUser = $userModel->getByUsername('nilesh');
    
    if ($nileshUser) {
        echo "<p>✓ User 'nilesh' exists</p>\n";
        echo "<p>User details: " . json_encode($nileshUser, JSON_PRETTY_PRINT) . "</p>\n";
    } else {
        echo "<p>⚠ User 'nilesh' does not exist</p>\n";
        echo "<p><a href='?create_nilesh=1'>Click here to create nilesh user</a></p>\n";
    }
} catch (Exception $e) {
    echo "<p>✗ User check error: " . $e->getMessage() . "</p>\n";
}

// Create nilesh user if requested
if (isset($_GET['create_nilesh'])) {
    echo "<h2>5. Creating Nilesh User</h2>\n";
    try {
        require_once 'models/User.php';
        $userModel = new User();
        
        $userData = [
            'username' => 'nilesh',
            'password' => 'password123',
            'name' => 'Nilesh User',
            'avatar_url' => 'https://i.pravatar.cc/150?u=nilesh',
            'role' => 'ADMIN'
        ];
        
        $user = $userModel->create($userData);
        echo "<p>✓ User 'nilesh' created successfully!</p>\n";
        echo "<p>Username: nilesh</p>\n";
        echo "<p>Password: password123</p>\n";
        echo "<p>User details: " . json_encode($user, JSON_PRETTY_PRINT) . "</p>\n";
    } catch (Exception $e) {
        echo "<p>✗ Error creating user: " . $e->getMessage() . "</p>\n";
    }
}

echo "<h2>Next Steps</h2>\n";
echo "<ol>\n";
echo "<li>If database has no tables, run <a href='install.php'>install.php</a></li>\n";
echo "<li>If nilesh user doesn't exist, create it above</li>\n";
echo "<li>Test login with: <a href='?test_login=1'>Test Login</a></li>\n";
echo "<li>Test the <a href='index.php'>main API endpoints</a></li>\n";
echo "</ol>\n";

// Test login if requested
if (isset($_GET['test_login'])) {
    echo "<h2>6. Testing Login</h2>\n";
    try {
        require_once 'models/User.php';
        $userModel = new User();
        
        $user = $userModel->authenticate('nilesh', 'password123');
        if ($user) {
            echo "<p>✓ Login test successful!</p>\n";
            echo "<p>Authenticated user: " . json_encode($user, JSON_PRETTY_PRINT) . "</p>\n";
        } else {
            echo "<p>✗ Login test failed - invalid credentials</p>\n";
        }
    } catch (Exception $e) {
        echo "<p>✗ Login test error: " . $e->getMessage() . "</p>\n";
    }
}