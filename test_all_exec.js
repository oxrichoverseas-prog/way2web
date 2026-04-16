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
    echo "Testing exec:\\n";
    if (function_exists('exec')) {
        exec('whoami 2>&1', $output, $ret);
        echo "exec: " . implode("\\n", $output) . " (Return: $ret)\\n";
    } else echo "exec disabled\\n";

    echo "\\nTesting passthru:\\n";
    if (function_exists('passthru')) {
        ob_start();
        passthru('whoami 2>&1', $ret2);
        $pt = ob_get_clean();
        echo "passthru: " . $pt . " (Return: $ret2)\\n";
    } else echo "passthru disabled\\n";

    echo "\\nTesting system:\\n";
    if (function_exists('system')) {
        ob_start();
        system('whoami 2>&1', $ret3);
        $sys = ob_get_clean();
        echo "system: " . $sys . " (Return: $ret3)\\n";
    } else echo "system disabled\\n";

    echo "\\nTesting popen:\\n";
    if (function_exists('popen')) {
        $handle = popen('whoami 2>&1', 'r');
        $read = fread($handle, 2096);
        echo "popen: " . $read . "\\n";
        pclose($handle);
    } else echo "popen disabled\\n";
    
    echo "\\nTesting proc_open:\\n";
    if (function_exists('proc_open')) {
        echo "proc_open enabled\\n";
    } else echo "proc_open disabled\\n";
  ?>`;
  
  conn.exec(`echo '${phpScriptStr}' > /home/u615253054/domains/way2vidyalaya.in/public_html/test_all_exec.php && /opt/alt/php83/usr/bin/php /home/u615253054/domains/way2vidyalaya.in/public_html/test_all_exec.php`, (err, stream) => {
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
