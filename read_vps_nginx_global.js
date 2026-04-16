const { Client } = require('ssh2');
const fs = require('fs');
const conn = new Client();
conn.on('ready', () => {
    let out = '';
    conn.exec('cat /www/server/nginx/conf/nginx.conf', (err, stream) => {
        stream.on('data', d => out += d).on('close', () => {
            fs.writeFileSync('vps_global_nginx.conf', out);
            conn.end();
        });
    });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
