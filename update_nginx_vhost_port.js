const { Client } = require('ssh2');
const conn = new Client();
conn.on('ready', () => {
    conn.exec('sed -i "s/proxy_pass http:\\/\\/127.0.0.1:3000/proxy_pass http:\\/\\/127.0.0.1:3001/g" /www/server/panel/vhost/nginx/way2vidyalaya.in.conf && systemctl reload nginx', (err, stream) => {
        stream.on('data', d => process.stdout.write(d)).on('close', () => {
            console.log('NGINX PORT UPDATED TO 3001.');
            conn.end();
        });
    });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
