const { Client } = require('ssh2');
const conn = new Client();
conn.on('ready', () => {
    conn.exec('sed -i "s/3001/3000/g; s/3333/3000/g" /www/server/panel/vhost/nginx/way2vidyalaya.in.conf && systemctl reload nginx', (err, stream) => {
        stream.on('data', d => process.stdout.write(d)).on('close', () => {
            console.log('NGINX PORT RESTORED TO 3000.');
            conn.end();
        });
    });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
