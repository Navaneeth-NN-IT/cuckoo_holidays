# Sensitive Configuration Files

This folder contains configuration files that require your own credentials.

## Files to Configure:

### 1. `credentials.json`
Google OAuth credentials for Google Drive integration.
- Get from: https://console.cloud.google.com/
- Required fields: client_id, client_secret, refresh_token

### 2. `drive_config.json`
Google Drive folder ID for file storage.
- Create a folder in Google Drive
- Get the folder ID from the URL

### 3. `db_config.php`
Database and SMTP configuration.
- Copy from `db_config.example.php`
- Fill in your database credentials
- Fill in your SMTP credentials

## Security Notes:
- NEVER commit actual credentials to Git
- These files are listed in .gitignore
- Keep backups of your credentials securely offline
