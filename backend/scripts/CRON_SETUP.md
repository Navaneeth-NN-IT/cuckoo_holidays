# Cron Job Setup for Cuckoo Holidays

To ensure emails are sent in the background, you need to set up a Cron Job on your Hostinger control panel.

## 1. Locate the Script
The script to run is located at:
`backend/scripts/process_email_queue.php`

On your server, the full path will likely look something like:
`/home/u123456789/domains/yourdomain.com/public_html/backend/scripts/process_email_queue.php`

## 2. Create the Cron Job
1. Log in to **Hostinger hPanel**.
2. Go to **Advanced** > **Cron Jobs**.
3. Select **Custom** (or choose "Once per minute" from the dropdown).
4. In the **Command** field, enter:
   ```bash
   /usr/bin/php /home/u791311696/domains/navaneethcodes.tech/public_html/cuckoo/backend/scripts/process_email_queue.php
   ```
   *(Note: Based on your domain and file manager, this is the most likely path. If it fails, use the get_path.php tool described below.)*

5. Set the schedule to run **Every Minute** (`* * * * *`).
6. Click **Save**.

## 3. Verify
- Go to your website and update a trip status.
- Wait 1-2 minutes.
- Check if the email is received.
- You can also check the log file at `backend/logs/cron_email.log` to see if the script is running and processing emails.

## Troubleshooting: Common Errors

### 1. "Permission denied"
If you see `failed to run command ... Permission denied`, it means you forgot to add `/usr/bin/php` at the start of the command.
**Wrong:** `/home/.../process_email_queue.php`
**Right:** `/usr/bin/php /home/.../process_email_queue.php`

### 2. "Could not open input file"
This means the path is wrong. Use the `get_path.php` tool described below to find the correct path.

## Troubleshooting: Find Exact Path
If the command above fails, upload `backend/public/get_path.php` to your server and visit:
`https://cuckooholidays.navaneethcodes.tech/backend/public/get_path.php`
It will show you the 100% correct command to copy-paste.
