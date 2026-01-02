<?php

class BackupController {
    private $db;
    private $backupDir;

    public function __construct() {
        $this->db = Database::getConnection();
        $this->backupDir = __DIR__ . '/../backups';
        if (!file_exists($this->backupDir)) {
            mkdir($this->backupDir, 0777, true);
        }
    }

    public function createBackup() {
        // Register shutdown function to catch fatal errors
        register_shutdown_function(function() {
            $error = error_get_last();
            if ($error && ($error['type'] === E_ERROR || $error['type'] === E_PARSE || $error['type'] === E_CORE_ERROR || $error['type'] === E_COMPILE_ERROR)) {
                if (ob_get_length()) ob_clean();
                http_response_code(500);
                echo json_encode(['success' => false, 'error' => 'Fatal Error: ' . $error['message'] . ' in ' . $error['file'] . ' on line ' . $error['line']]);
            }
        });

        set_time_limit(600); // 10 minutes
        ini_set('memory_limit', '1024M'); // Increase to 1GB just in case

        $this->log("Starting incremental backup process...");

        try {
            // 1. Prepare Directories
            $dbBackupDir = $this->backupDir . '/db';
            $filesBackupDir = $this->backupDir . '/files';
            
            if (!file_exists($dbBackupDir)) mkdir($dbBackupDir, 0777, true);
            if (!file_exists($filesBackupDir)) mkdir($filesBackupDir, 0777, true);

            // 2. Dump Database
            $this->log("Dumping database...");
            $sqlFile = $this->dumpDatabase($dbBackupDir);
            $this->log("Database dumped to: $sqlFile");

            // 3. Sync Files (Incremental)
            $this->log("Syncing files...");
            $sourceDir = __DIR__ . '/../public/uploads';
            $stats = ['copied' => 0, 'skipped' => 0, 'errors' => 0];
            
            if (file_exists($sourceDir)) {
                $this->syncFiles($sourceDir, $filesBackupDir, $stats);
            }
            
            $this->log("File sync complete. Copied: {$stats['copied']}, Skipped: {$stats['skipped']}, Errors: {$stats['errors']}");

            // Return success
            if (ob_get_length()) ob_clean();
            echo json_encode([
                'success' => true,
                'message' => "Backup completed. DB dumped. Files synced (Copied: {$stats['copied']}).",
                'local_path' => '/backend/backups/'
            ]);

        } catch (Throwable $e) {
            $this->log("Exception: " . $e->getMessage() . "\n" . $e->getTraceAsString());
            if (ob_get_length()) ob_clean();
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }

    private function log($msg) {
        file_put_contents(__DIR__ . '/../backup_debug.log', date('[Y-m-d H:i:s] ') . $msg . "\n", FILE_APPEND);
    }

    private function dumpDatabase($outputDir) {
        $tables = [];
        $stmt = $this->db->query("SHOW TABLES");
        while ($row = $stmt->fetch(PDO::FETCH_NUM)) {
            $tables[] = $row[0];
        }

        $sql = "-- Cuckoo Backup " . date('Y-m-d H:i:s') . "\n\n";
        $sql .= "SET FOREIGN_KEY_CHECKS=0;\n\n";

        foreach ($tables as $table) {
            // Structure
            $row = $this->db->query("SHOW CREATE TABLE `$table`")->fetch(PDO::FETCH_NUM);
            $sql .= "\n\n" . $row[1] . ";\n\n";

            // Data
            $rows = $this->db->query("SELECT * FROM `$table`");
            while ($row = $rows->fetch(PDO::FETCH_ASSOC)) {
                $sql .= "INSERT INTO `$table` VALUES(";
                $values = [];
                foreach ($row as $value) {
                    if ($value === null) {
                        $values[] = "NULL";
                    } else {
                        $values[] = $this->db->quote($value);
                    }
                }
                $sql .= implode(',', $values);
                $sql .= ");\n";
            }
        }

        $sql .= "\nSET FOREIGN_KEY_CHECKS=1;\n";

        $filename = $outputDir . '/db_dump_' . date('Y-m-d_H-i-s') . '.sql';
        file_put_contents($filename, $sql);
        return $filename;
    }

    private function syncFiles($source, $dest, &$stats) {
        if (!is_dir($dest)) {
            mkdir($dest, 0777, true);
        }

        $iterator = new DirectoryIterator($source);
        foreach ($iterator as $fileinfo) {
            if ($fileinfo->isDot()) continue;

            $sourcePath = $fileinfo->getPathname();
            $destPath = $dest . '/' . $fileinfo->getFilename();

            if ($fileinfo->isDir()) {
                $this->syncFiles($sourcePath, $destPath, $stats);
            } else {
                // Check if file needs to be copied
                $shouldCopy = false;
                if (!file_exists($destPath)) {
                    $shouldCopy = true;
                } else {
                    // Compare modification time and size
                    if ($fileinfo->getMTime() > filemtime($destPath) || $fileinfo->getSize() !== filesize($destPath)) {
                        $shouldCopy = true;
                    }
                }

                if ($shouldCopy) {
                    if (copy($sourcePath, $destPath)) {
                        $stats['copied']++;
                        // Preserve modification time
                        touch($destPath, $fileinfo->getMTime());
                    } else {
                        $stats['errors']++;
                        $this->log("Failed to copy: $sourcePath");
                    }
                } else {
                    $stats['skipped']++;
                }
            }
        }
    }
}
