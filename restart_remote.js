const { Client } = require('ssh2');
const config = { host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF' };
const conn = new Client();
conn.on('ready', () => {
    conn.exec('systemctl restart nginx && pm2 restart w2v-frontend', (err, stream) => {
        stream.on('data', d => process.stdout.write(d)).on('close', () => {
            console.log('\nNGINX and PM2 restarted on server.');
            conn.end();
        });
    });
}).connect(config);
