const { Client } = require('ssh2');
const fs = require('fs');
const conn = new Client();
conn.on('ready', () => {
    let out = '';
    conn.exec('nginx -T', (err, stream) => {
        stream.on('data', d => out += d).on('close', () => {
            fs.writeFileSync('vps_nginx_full.txt', out);
            conn.end();
        });
    });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
