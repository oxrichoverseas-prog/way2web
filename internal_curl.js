const { Client } = require('ssh2');
const fs = require('fs');
const conn = new Client();
conn.on('ready', () => {
    let output = '';
    // Test direct next.js server
    conn.exec('curl -s http://127.0.0.1:3000/ | grep "BUILD_TIME" && curl -s http://127.0.0.1:3000/?v=123 | grep "BUILD_TIME"', (err, stream) => {
        stream.on('data', d => output += d).on('close', () => {
            fs.writeFileSync('vps_internal_curl_check.txt', output);
            conn.end();
        });
    });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
