const { Client } = require('ssh2');
const conn = new Client();
const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

const newIndexPhp = `<?php
$path = $_SERVER['REQUEST_URI'];
$port = 3001; // Default: Frontend

// Route ALL /api/ requests to the Backend on port 5005
if (strpos($path, '/api/') === 0 || strpos($path, '/api/') !== false) {
    $port = 5005;
}
// Also route /uploads/ to backend for images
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

// Lazy Auto-Start Watchdog Logic
if (curl_errno($ch)) {
    // Node.js processes are likely down. Trigger the watchdog script!
    $watchdogPath = '/home/u615253054/domains/way2vidyalaya.in/public_html/watchdog.sh';
    shell_exec("nohup bash " . $watchdogPath . " > /dev/null 2>&1 &");
    
    // Give it 2 seconds to see if it immediately starts
    sleep(2);
    $response = curl_exec($ch); // second attempt
}

if (curl_errno($ch)) {
    header('Content-Type: application/json');
    http_response_code(503);
    echo json_encode(['error' => 'System warming up', 'message' => 'Servers were asleep and are actively starting. Please refresh in 5 seconds.']);
} else {
    // Separate headers from body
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
    // Convert to base64 to avoid ssh shell escaping issues
    const b64 = Buffer.from(newIndexPhp).toString('base64');
    conn.exec(`echo "${b64}" | base64 -d > /home/u615253054/domains/way2vidyalaya.in/public_html/index.php`, (err, stream) => {
        if (err) throw err;
        stream.on('data', d => console.log(d.toString()));
        stream.on('close', () => {
            console.log("Lazy Watchdog injected into index.php successfully.");
            conn.end();
        });
    });
}).connect(config);
