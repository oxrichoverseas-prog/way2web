const { Client } = require('ssh2');
const fs = require('fs');
const conn = new Client();
conn.on('ready', () => {
    let output = '';
    conn.exec('cat /www/server/panel/vhost/nginx/way2vidyalaya.in.conf', (err, stream) => {
        stream.on('data', d => output += d).on('close', () => {
            fs.writeFileSync('vps_actual_nginx.conf', output);
            conn.end();
        });
    });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
