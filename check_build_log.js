const { Client } = require('ssh2');
const fs = require('fs');
const conn = new Client();
conn.on('ready', () => {
    conn.exec('cd /www/wwwroot/way2vidyalaya.in/frontend && npm run build > build_log.txt 2>&1', (err, stream) => {
        stream.on('close', () => {
            conn.exec('cat /www/wwwroot/way2vidyalaya.in/frontend/build_log.txt', (e, s) => {
                let out = '';
                s.on('data', d => out += d).on('close', () => {
                    fs.writeFileSync('vps_build_log.txt', out);
                    conn.end();
                });
            });
        });
    });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
