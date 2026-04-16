const { Client } = require('ssh2');
const fs = require('fs');
const conn = new Client();
conn.on('ready', () => {
    let output = '';
    conn.exec('tail -n 100 /www/wwwlogs/way2vidyalaya.in.error.log', (err, stream) => {
        stream.on('data', d => output += d).on('close', () => {
            fs.writeFileSync('nginx_error_log.txt', output);
            conn.end();
        });
    });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
