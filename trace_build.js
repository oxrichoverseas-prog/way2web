const { Client } = require('ssh2');
const fs = require('fs');
const conn = new Client();
conn.on('ready', () => {
    let output = '';
    conn.exec('cd /www/wwwroot/way2vidyalaya.in/frontend && npm run build > build_trace.log 2>&1', (err, stream) => {
        stream.on('data', d => output += d).on('close', () => {
            console.log('Build trace log created.');
            conn.end();
        });
    });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
