const { Client } = require('ssh2');
const conn = new Client();
conn.on('ready', () => {
    conn.exec('nginx -T | grep -i "server_name.*way2vidyalaya.in"', (err, stream) => {
        stream.on('data', d => process.stdout.write(d)).on('close', () => conn.end());
    });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
