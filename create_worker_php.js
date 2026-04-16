const { Client } = require('ssh2');
const conn = new Client();
const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

const workerPhpStr = `<?php
    ignore_user_abort(true); // Run even if connection closes
    set_time_limit(0);
    header("Connection: close");
    flush(); 
    if (function_exists('fastcgi_finish_request')) { fastcgi_finish_request(); }

    // Run the watchdog
    $watchdog = '/home/u615253054/domains/way2vidyalaya.in/public_html/watchdog.sh';
    
    // We will try simple proc_open if it's there
    if (function_exists('proc_open')) {
        $descriptorspec = [0 => ["pipe", "r"], 1 => ["pipe", "w"], 2 => ["pipe", "w"]];
        $process = proc_open("bash " . $watchdog, $descriptorspec, $pipes);
        if (is_resource($process)) {
            fclose($pipes[0]); fclose($pipes[1]); fclose($pipes[2]);
            proc_close($process);
        }
    }
?>`;

conn.on('ready', () => {
    const b64 = Buffer.from(workerPhpStr).toString('base64');
    conn.exec(`echo "${b64}" | base64 -d > /home/u615253054/domains/way2vidyalaya.in/public_html/auto_worker.php`, (err, stream) => {
        stream.on('close', () => {
             console.log("auto_worker.php created.");
             conn.end();
        });
    });
}).connect(config);
