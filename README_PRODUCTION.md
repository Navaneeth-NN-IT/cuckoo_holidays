# Production Deployment Guide for Hostinger

This guide will help you deploy your Cuckoo Holidays application to the subdomain `cuckooholidays.navaneethcodes.tech` (folder `cuckoo`).

## Prerequisites

1.  **Hostinger Account**: Access to hPanel.
2.  **Database**: A MySQL database created on Hostinger.
3.  **Subdomain**: The subdomain `cuckooholidays.navaneethcodes.tech` should point to the `cuckoo` folder in your `public_html`.

## Step 1: Build for Production

I have created a PowerShell script to automate the build process.

1.  Open a terminal in VS Code.
2.  Run the build script:
    ```powershell
    ./build_production.ps1
    ```
    *Note: If you get a permission error, you might need to run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` first, or just run the commands inside the script manually.*

This script will:
-   Install frontend dependencies and build the React app.
-   Create a `dist_production` folder.
-   Copy the built frontend files to `dist_production`.
-   Copy the backend files to `dist_production/backend`.
-   Create the necessary `.htaccess` file for routing.
-   Create a `db_config.php` template in `dist_production/backend`.

## Step 2: Upload to Hostinger

1.  Go to Hostinger File Manager.
2.  Navigate to `public_html/cuckoo`.
3.  **Delete** any existing files in this folder (if any).
4.  Upload the **contents** of the `dist_production` folder to `public_html/cuckoo`.
    -   You should see `index.html`, `assets/`, `backend/`, `.htaccess`, etc., directly inside `cuckoo`.

## Step 3: Configure Database

1.  In Hostinger File Manager, open `backend/db_config.php`.
2.  Edit the file with your Hostinger database credentials:
    ```php
    putenv('DB_HOST=localhost');
    putenv('DB_NAME=u123456789_cuckoo'); // Your Database Name
    putenv('DB_USER=u123456789_user');   // Your Database User
    putenv('DB_PASS=your_password');     // Your Database Password
    ```
3.  Save the file.

## Step 4: Import Database Schema

1.  Go to phpMyAdmin in Hostinger.
2.  Select your database.
3.  Go to the **Import** tab.
4.  Upload the latest SQL dump file from your local `backups/` folder (e.g., `backups/db_dump_2025-12-23_11-41-23.sql`).
5.  Click **Import**.

## Step 5: Permissions (Important)

1.  In Hostinger File Manager, right-click on `backend/public/uploads`.
2.  Select **Permissions**.
3.  Ensure it is set to `755` (or `777` if you face permission issues with uploads).
4.  Do the same for `backend/backend_backup` if you plan to use backups.

## Troubleshooting

-   **404 on Refresh**: The `.htaccess` file in the root should handle this. Ensure it was uploaded correctly (files starting with `.` are sometimes hidden).
-   **API Errors**: Check the Network tab in Developer Tools.
    -   If you see 404 for `/api/...`, check the `.htaccess` rewrite rules.
    -   If you see 500 errors, check `backend/public/error_log` (if enabled) or enable `display_errors` temporarily in `backend/public/index.php`.

## Folder Structure on Hostinger

```
public_html/
  cuckoo/
    .htaccess
    index.html
    vite.svg
    assets/
      ...
    backend/
      db_config.php
      src/
      public/
        index.php
        uploads/
      ...
```
