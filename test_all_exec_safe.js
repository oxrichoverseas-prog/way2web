const { Client } = require('ssh2');
const conn = new Client();
const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

const phpScriptStr = `<?php
echo "Testing exec:\\n";
if (function_exists('exec')) {
    exec('whoami 2>&1', $output, $ret);
    echo "exec: " . implode("\\n", $output) . " (Return: $ret)\\n";
} else echo "exec disabled\\n";

echo "Testing proc_open:\\n";
if (function_exists('proc_open')) {
    echo "proc_open enabled\\n";
} else echo "proc_open disabled\\n";

echo "Testing popen:\\n";
if (function_exists('popen')) {
    echo "popen enabled\\n";
} else echo "popen disabled\\n";
?>`;

conn.on('ready', () => {
  const b64 = Buffer.from(phpScriptStr).toString('base64');
  conn.exec(`echo "${b64}" | base64 -d > /home/u615253054/domains/way2vidyalaya.in/public_html/test_all_exec.php && /opt/alt/php83/usr/bin/php /home/u615253054/domains/way2vidyalaya.in/public_html/test_all_exec.php`, (err, stream) => {
    if (err) throw err;
    let out = '';
    stream.on('data', d => out += d.toString());
    stream.on('close', () => {
        console.log("PHP Execution Methods Test:");
        console.log(out.trim());
        conn.end();
    });
  });
}).connect(config);
