const { Client } = require('ssh2');
const conn = new Client();
const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

conn.on('ready', () => {
  const phpScriptStr = `<?php
    $out = shell_exec('whoami');
    echo "Output: " . $out;
  ?>`;
  
  // Write the test php file and try curling it
  conn.exec(`echo '${phpScriptStr}' > /home/u615253054/domains/way2vidyalaya.in/public_html/test_exec.php && curl -s http://127.0.0.1/test_exec.php -H "Host: way2vidyalaya.in"`, (err, stream) => {
    if (err) throw err;
    let out = '';
    stream.on('data', d => out += d.toString());
    stream.on('close', () => {
        console.log("PHP Exec Test:");
        console.log(out.trim());
        conn.end();
    });
  });
}).connect(config);
