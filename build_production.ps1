
# Build Production Script for Cuckoo Holidays

$ErrorActionPreference = "Stop"

Write-Host "Starting Production Build..."

# 1. Build Frontend
Write-Host "Building Frontend..."
Set-Location "frontend"
npm install
npm run build
Set-Location ".."

# 2. Create Distribution Folder
$distDir = "dist_production"
if (Test-Path $distDir) {
    Remove-Item -Recurse -Force $distDir
}
New-Item -ItemType Directory -Path $distDir | Out-Null

# 3. Copy Frontend Build
Write-Host "Copying Frontend files..."
Copy-Item -Recurse "frontend/dist/*" "$distDir/"

# 3.1 Copy Images Folder
Write-Host "Copying Images folder..."
if (Test-Path "images") {
    $imagesDest = "$distDir/images"
    New-Item -ItemType Directory -Path $imagesDest | Out-Null
    Copy-Item -Recurse "images/*" "$imagesDest/"
}


# 4. Copy Backend
Write-Host "Copying Backend files..."
$backendDest = "$distDir/backend"
New-Item -ItemType Directory -Path $backendDest | Out-Null

# Copy src, public, templates, vendor (if exists)
# We exclude .git, node_modules, tests, etc.
$exclude = @(".git", ".gitignore", "node_modules", "tests", "backend_backup", "README.md")

Copy-Item -Recurse "backend/src" "$backendDest/"
Copy-Item -Recurse "backend/public" "$backendDest/"
Copy-Item -Recurse "backend/templates" "$backendDest/"
Copy-Item -Recurse "backend/scripts" "$backendDest/"
Copy-Item -Recurse "backend/db" "$backendDest/"

# Create logs directory
if (-not (Test-Path "$backendDest/logs")) {
    New-Item -ItemType Directory -Path "$backendDest/logs" | Out-Null
}

if (Test-Path "backend/vendor") {
    Copy-Item -Recurse "backend/vendor" "$backendDest/"
} else {
    Write-Warning "backend/vendor folder not found. Make sure to run 'composer install' in backend if you have dependencies."
}
# Copy root backend files like composer.json if needed, but mainly we need the code.
Copy-Item "backend/composer.json" "$backendDest/" -ErrorAction SilentlyContinue
Copy-Item "backend/composer.lock" "$backendDest/" -ErrorAction SilentlyContinue
Copy-Item "backend/credentials.json" "$backendDest/" -ErrorAction SilentlyContinue
Copy-Item "backend/drive_config.json" "$backendDest/" -ErrorAction SilentlyContinue

# Protect sensitive files in backend root
Write-Host "Securing Backend Root..."
$backendHtaccess = @'
<FilesMatch "\.(json|lock|git|env|sql|md)$">
    Order Allow,Deny
    Deny from all
</FilesMatch>
Options -Indexes
'@
Set-Content -Path "$backendDest/.htaccess" -Value $backendHtaccess

# Create Backups Directory with Security
Write-Host "Securing Backups Directory..."
$backupsDest = "$backendDest/backups"
if (-not (Test-Path $backupsDest)) {
    New-Item -ItemType Directory -Path $backupsDest | Out-Null
}
Set-Content -Path "$backupsDest/.htaccess" -Value "Deny from all"

# 5. Create Root .htaccess
Write-Host "Creating .htaccess..."
$htaccessContent = @'
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # Rewrite /api requests to the backend
  RewriteRule ^api/(.*)$ backend/public/index.php [L,QSA]

  # Rewrite /uploads requests to the backend uploads folder
  RewriteRule ^uploads/(.*)$ backend/public/uploads/$1 [L]

  # React Router: Rewrite everything else to index.html
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteCond %{REQUEST_URI} !^/backend/
  RewriteRule ^ index.html [L]
</IfModule>
'@
Set-Content -Path "$distDir/.htaccess" -Value $htaccessContent

# 6. Create DB Config Template
Write-Host "Creating DB Config Template..."
$dbConfig = @"
<?php
// Production Database Configuration
// Edit this file with your Hostinger Database Credentials

putenv('DB_HOST=localhost');
putenv('DB_NAME=u168476768_cuckoo');
putenv('DB_USER=u168476768_cuckoo');
putenv('DB_PASS=Navaneethng07#');
"@
Set-Content -Path "$distDir/backend/db_config.php" -Value $dbConfig

# Modify index.php to load db_config.php if it exists
$indexPhpPath = "$distDir/backend/public/index.php"
$indexContent = Get-Content $indexPhpPath
$newIndexContent = $indexContent -replace "// Load database connection", "// Load database connection`nif (file_exists(__DIR__ . '/../db_config.php')) { require_once __DIR__ . '/../db_config.php'; }"
Set-Content -Path $indexPhpPath -Value $newIndexContent

Write-Host "Build Complete! The 'dist_production' folder is ready to be uploaded to Hostinger."
