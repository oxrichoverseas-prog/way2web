const { Client } = require('ssh2');
const fs = require('fs');
const conn = new Client();
conn.on('ready', () => {
    let output = '';
    conn.exec('tail -n 100 /root/.pm2/logs/w2v-frontend-error.log', (err, stream) => {
        stream.on('data', d => output += d).on('close', () => {
            fs.writeFileSync('vps_pm2_logs.txt', output);
            conn.end();
        });
    });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
