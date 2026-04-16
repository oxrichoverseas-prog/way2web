const { Client } = require('ssh2');
const conn = new Client();
const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

const phpScriptStr = `<?php
    echo "fastcgi check:\\n";
    if (function_exists('fastcgi_finish_request')) {
        echo "fastcgi_finish_request is ENABLED!\\n";
    } else {
        echo "fastcgi_finish_request is DISABLED!\\n";
    }
?>`;

conn.on('ready', () => {
  const b64 = Buffer.from(phpScriptStr).toString('base64');
  conn.exec(`echo "${b64}" | base64 -d > /home/u615253054/domains/way2vidyalaya.in/public_html/test_fastcgi.php && curl -s http://127.0.0.1/test_fastcgi.php -H "Host: way2vidyalaya.in"`, (err, stream) => {
    if (err) throw err;
    let out = '';
    stream.on('data', d => out += d.toString());
    stream.on('close', () => {
        console.log(out.trim());
        conn.end();
    });
  });
}).connect(config);
