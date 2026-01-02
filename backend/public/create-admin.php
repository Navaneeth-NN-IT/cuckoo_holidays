<?php
/**
 * Create Admin User
 * Run this file once to create an admin account
 * Access: http://localhost/cuckoo/backend/public/create-admin.php
 */

require_once __DIR__ . '/../src/Database.php';

// Admin credentials - CHANGE THESE VALUES
$adminData = [
    'name' => 'Admin User',
    'phone' => '9876543210',
    'email' => 'admin@cuckoo.com',
    'password' => 'admin123', // Change this password
    'role' => 'admin',
    'status' => 'active'
];

try {
    $db = Database::getConnection();
    
    // Check if admin with this phone already exists
    $checkStmt = $db->prepare("SELECT id, name FROM users WHERE phone = ?");
    $checkStmt->execute([$adminData['phone']]);
    $existing = $checkStmt->fetch(PDO::FETCH_ASSOC);
    
    if ($existing) {
        echo "<h2 style='color: orange;'>⚠️ Admin Already Exists</h2>";
        echo "<p>An admin with phone number <strong>{$adminData['phone']}</strong> already exists.</p>";
        echo "<p>Name: <strong>{$existing['name']}</strong></p>";
        echo "<p>ID: <strong>{$existing['id']}</strong></p>";
        echo "<hr>";
        echo "<p>If you want to create a different admin, change the phone number in this file.</p>";
        exit;
    }
    
    // Hash the password
    $hashedPassword = password_hash($adminData['password'], PASSWORD_BCRYPT);
    
    // Insert admin user
    $stmt = $db->prepare("
        INSERT INTO users (name, phone, email, password, role, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, NOW())
    ");
    
    $success = $stmt->execute([
        $adminData['name'],
        $adminData['phone'],
        $adminData['email'],
        $hashedPassword,
        $adminData['role'],
        $adminData['status']
    ]);
    
    if ($success) {
        $adminId = $db->lastInsertId();
        
        echo "<!DOCTYPE html>
        <html>
        <head>
            <title>Admin Created</title>
            <style>
                body { 
                    font-family: Arial, sans-serif; 
                    max-width: 600px; 
                    margin: 50px auto; 
                    padding: 20px;
                    background: #f5f5f5;
                }
                .success {
                    background: #d4edda;
                    border: 1px solid #c3e6cb;
                    color: #155724;
                    padding: 20px;
                    border-radius: 5px;
                    margin-bottom: 20px;
                }
                .info {
                    background: #fff;
                    border: 1px solid #ddd;
                    padding: 20px;
                    border-radius: 5px;
                }
                .info table {
                    width: 100%;
                    border-collapse: collapse;
                }
                .info table td {
                    padding: 10px;
                    border-bottom: 1px solid #eee;
                }
                .info table td:first-child {
                    font-weight: bold;
                    width: 150px;
                }
                .warning {
                    background: #fff3cd;
                    border: 1px solid #ffeaa7;
                    color: #856404;
                    padding: 15px;
                    border-radius: 5px;
                    margin-top: 20px;
                }
                .btn {
                    display: inline-block;
                    padding: 10px 20px;
                    background: #dc3545;
                    color: white;
                    text-decoration: none;
                    border-radius: 5px;
                    margin-top: 20px;
                }
            </style>
        </head>
        <body>
            <div class='success'>
                <h2>✅ Admin User Created Successfully!</h2>
            </div>
            
            <div class='info'>
                <h3>Admin Credentials</h3>
                <table>
                    <tr>
                        <td>ID:</td>
                        <td><strong>{$adminId}</strong></td>
                    </tr>
                    <tr>
                        <td>Name:</td>
                        <td><strong>{$adminData['name']}</strong></td>
                    </tr>
                    <tr>
                        <td>Phone:</td>
                        <td><strong>{$adminData['phone']}</strong></td>
                    </tr>
                    <tr>
                        <td>Email:</td>
                        <td><strong>{$adminData['email']}</strong></td>
                    </tr>
                    <tr>
                        <td>Password:</td>
                        <td><strong>{$adminData['password']}</strong></td>
                    </tr>
                    <tr>
                        <td>Role:</td>
                        <td><strong>{$adminData['role']}</strong></td>
                    </tr>
                    <tr>
                        <td>Status:</td>
                        <td><strong>{$adminData['status']}</strong></td>
                    </tr>
                </table>
            </div>
            
            <div class='warning'>
                <h4>⚠️ Important Security Notes:</h4>
                <ul>
                    <li><strong>Delete this file immediately</strong> after creating the admin account for security reasons.</li>
                    <li>Change the default password after first login.</li>
                    <li>Keep your admin credentials secure.</li>
                </ul>
            </div>
            
            <a href='../../frontend/index.html' class='btn'>Go to Login Page</a>
        </body>
        </html>";
    } else {
        echo "<h2 style='color: red;'>❌ Error</h2>";
        echo "<p>Failed to create admin user.</p>";
    }
    
} catch (PDOException $e) {
    echo "<h2 style='color: red;'>❌ Database Error</h2>";
    echo "<p>Error: " . $e->getMessage() . "</p>";
    echo "<p>Make sure the database connection is configured correctly.</p>";
}
?>
