const { Client } = require('ssh2');

const conn = new Client();
const SSH_CONFIG = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

function runCmd(conn, cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let out = '';
      stream.on('data', d => out += d.toString());
      stream.stderr.on('data', d => out += d.toString());
      stream.on('close', () => resolve(out));
    });
  });
}

async function fix() {
  return new Promise((resolve, reject) => {
    conn.on('ready', async () => {
      console.log('=== SSH Connected ===\n');
      const base = '/home/u615253054/domains/way2vidyalaya.in/public_html';

      try {
        // Fix index.php to handle encoding properly
        const fixedIndexPhp = `<?php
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
// Tell curl to accept and auto-decode compressed responses
curl_setopt($ch, CURLOPT_ENCODING, '');

// Forward request headers (but NOT Accept-Encoding to avoid double-compression)
$headers = [];
foreach (getallheaders() as $name => $value) {
    $lower = strtolower($name);
    if ($lower !== 'host' && $lower !== 'accept-encoding') {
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
    
    // Forward important headers from backend
    foreach (explode("\\r\\n", $resp_headers) as $header) {
        $lower = strtolower($header);
        // Forward content-type, cache-control, set-cookie, etc.
        // But skip content-encoding since curl already decoded it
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

        console.log('--- Writing fixed index.php ---');
        console.log(await runCmd(conn, `cat > ${base}/index.php << 'PHPEOF'
${fixedIndexPhp}
PHPEOF
echo "index.php updated"
`));

        // Wait a moment and test
        await new Promise(r => setTimeout(r, 2000));

        // Test the result
        console.log('\n--- Test homepage ---');
        const result = await runCmd(conn, `curl -s http://127.0.0.1:3000/ 2>&1 | head -c 500`);
        console.log(result);

        console.log('\n--- Test via proxy ---');
        const proxyResult = await runCmd(conn, `curl -s https://way2vidyalaya.in/ 2>&1 | head -c 500`);
        console.log(proxyResult);

        console.log('\n--- Test API universities ---');
        const apiResult = await runCmd(conn, `curl -s https://way2vidyalaya.in/api/universities 2>&1 | head -c 300`);
        console.log(apiResult);

      } catch (e) {
        console.error('Error:', e.message);
      }

      conn.end();
      resolve();
    });

    conn.on('error', (err) => {
      console.error('SSH Error:', err.message);
      reject(err);
    });

    conn.connect(SSH_CONFIG);
  });
}

fix().catch(console.error);
