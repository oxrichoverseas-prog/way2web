const { Client } = require('ssh2');
const fs = require('fs');
const conn = new Client();
conn.on('ready', () => {
    let output = '';
    conn.exec('cat /www/wwwroot/way2vidyalaya.in/frontend/build_trace.log', (err, stream) => {
        stream.on('data', d => output += d).on('close', () => {
            fs.writeFileSync('vps_build_trace.txt', output);
            conn.end();
        });
    });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
