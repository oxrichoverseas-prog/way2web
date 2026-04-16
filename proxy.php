<?php
$path = $_SERVER['REQUEST_URI'];
$port = 3000; // Default: Frontend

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

// Forward request headers
$headers = [];
foreach (getallheaders() as $name => $value) {
    if (strtolower($name) !== 'host') {
        $headers[] = "$name: $value";
    }
}
curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);

// Forward body for POST/PUT/PATCH
if (in_array($method, ['POST', 'PUT', 'PATCH', 'DELETE'])) {
    curl_setopt($ch, CURLOPT_POSTFIELDS, file_get_contents('php://input'));
}

$response = curl_exec($ch);
if (curl_errno($ch)) {
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Backend not ready', 'message' => 'Please refresh in 10 seconds.']);
} else {
    // Separate headers from body
    $header_size = curl_getinfo($ch, CURLINFO_HEADER_SIZE);
    $resp_headers = substr($response, 0, $header_size);
    $body = substr($response, $header_size);
    
    // Forward content-type header from backend
    foreach (explode("\r\n", $resp_headers) as $header) {
        if (stripos($header, 'content-type:') === 0) {
            header($header);
        }
    }
    
    $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    http_response_code($http_code);
    echo $body;
}
curl_close($ch);
?>
