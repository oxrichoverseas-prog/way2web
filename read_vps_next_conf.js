const { Client } = require('ssh2');
const fs = require('fs');
const conn = new Client();
conn.on('ready', () => {
    let out = '';
    conn.exec('cat /www/wwwroot/way2vidyalaya.in/frontend/next.config.ts', (err, stream) => {
        stream.on('data', d => out += d).on('close', () => {
            fs.writeFileSync('vps_next_config.ts', out);
            conn.end();
        });
    });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
