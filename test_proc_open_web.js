const { Client } = require('ssh2');
const conn = new Client();
const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

const phpScriptStr = `<?php
echo "Testing proc_open:\\n";
$descriptorspec = [
    0 => ["pipe", "r"],  // stdin
    1 => ["pipe", "w"],  // stdout
    2 => ["pipe", "w"]   // stderr
];
$process = proc_open('echo "hello from proc_open"', $descriptorspec, $pipes);
if (is_resource($process)) {
    $stdout = stream_get_contents($pipes[1]);
    fclose($pipes[0]);
    fclose($pipes[1]);
    fclose($pipes[2]);
    $return_value = proc_close($process);
    echo "Output: " . $stdout;
} else {
    echo "proc_open failed to return a resource.";
}
?>`;

conn.on('ready', () => {
  const b64 = Buffer.from(phpScriptStr).toString('base64');
  conn.exec(`echo "${b64}" | base64 -d > /home/u615253054/domains/way2vidyalaya.in/public_html/test_proc_open.php && curl -s http://127.0.0.1/test_proc_open.php -H "Host: way2vidyalaya.in"`, (err, stream) => {
    if (err) throw err;
    let out = '';
    stream.on('data', d => out += d.toString());
    stream.on('close', () => {
        console.log("PHP proc_open Test:");
        console.log(out.trim());
        conn.end();
    });
  });
}).connect(config);
