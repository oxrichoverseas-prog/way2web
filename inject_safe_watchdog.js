const { Client } = require('ssh2');
const conn = new Client();
const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

const workingIndexPhp = `<?php
$path = $_SERVER['REQUEST_URI'];
$port = 3001; // Default: Frontend

if (strpos($path, '/api/') === 0 || strpos($path, '/api/') !== false) {
    $port = 5005;
}
if (strpos($path, '/uploads/') === 0 || strpos($path, '/uploads/') !== false) {
    $port = 5005;
}

$host = '127.0.0.1';
$method = $_SERVER['REQUEST_METHOD'];

$ch = curl_init("http://$host:$port$path");
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
curl_setopt($ch, CURLOPT_HEADER, true);
curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
curl_setopt($ch, CURLOPT_TIMEOUT, 30);
curl_setopt($ch, CURLOPT_ENCODING, '');

$headers = [];
foreach (getallheaders() as $name => $value) {
    $lower = strtolower($name);
    if ($lower !== 'host' && $lower !== 'accept-encoding') {
        $headers[] = "$name: $value";
    }
}
curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);

if (in_array($method, ['POST', 'PUT', 'PATCH', 'DELETE'])) {
    curl_setopt($ch, CURLOPT_POSTFIELDS, file_get_contents('php://input'));
}

$response = curl_exec($ch);

if (curl_errno($ch)) {
    // Backend seems down. Trigger watchdog safely using proc_open
    if (function_exists('proc_open')) {
        $watchdog = '/home/u615253054/domains/way2vidyalaya.in/public_html/watchdog.sh';
        $cmd = "nohup bash " . escapeshellarg($watchdog) . " > /dev/null 2>&1 &";
        $descriptorspec = [
            0 => ["pipe", "r"],
            1 => ["pipe", "w"],
            2 => ["pipe", "w"]
        ];
        $process = proc_open($cmd, $descriptorspec, $pipes);
        if (is_resource($process)) {
            fclose($pipes[0]);
            fclose($pipes[1]);
            fclose($pipes[2]);
            proc_close($process);
        }
    }
    
    header('Content-Type: application/json');
    http_response_code(503);
    echo json_encode(['error' => 'System warming up', 'message' => 'Servers were asleep and are actively restarting. Please refresh in 5 seconds.']);
} else {
    $header_size = curl_getinfo($ch, CURLINFO_HEADER_SIZE);
    $resp_headers = substr($response, 0, $header_size);
    $body = substr($response, $header_size);
    
    foreach (explode("\\r\\n", $resp_headers) as $header) {
        $lower = strtolower($header);
        if (stripos($header, 'content-type:') === 0 ||
            stripos($header, 'cache-control:') === 0 ||
            stripos($header, 'set-cookie:') === 0 ||
            stripos($header, 'x-') === 0 ||
            stripos($header, 'access-control') === 0) {
            header($header);
        }
    }
    
    $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    http_response_code($http_code);
    echo $body;
}
curl_close($ch);
?>`;

conn.on('ready', () => {
    const b64 = Buffer.from(workingIndexPhp).toString('base64');
    conn.exec(`echo "${b64}" | base64 -d > /home/u615253054/domains/way2vidyalaya.in/public_html/index.php`, (err, stream) => {
        if (err) throw err;
        stream.on('data', d => console.log(d.toString()));
        stream.on('close', () => {
            console.log("Safe auto-start injected directly via proc_open into index.php.");
            conn.end();
        });
    });
}).connect(config);
