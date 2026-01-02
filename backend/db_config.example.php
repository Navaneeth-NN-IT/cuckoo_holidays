<?php
// Production Database Configuration
// Copy this file to db_config.php and fill in your credentials

putenv('DB_HOST=localhost');
putenv('DB_NAME=your_database_name');
putenv('DB_USER=your_database_user');
putenv('DB_PASS=your_database_password');

// SMTP Configuration for Email Service
putenv('SMTP_USER=your_email@domain.com');
putenv('SMTP_PASS=your_email_password');
putenv('APP_ENV=production');
