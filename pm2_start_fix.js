const { Client } = require('ssh2');
const conn = new Client();
conn.on('ready', () => {
    conn.exec('cd /www/wwwroot/way2vidyalaya.in/v1_temp/frontend && PORT=3001 pm2 restart w2v-frontend --update-env || PORT=3001 pm2 start server.js --name w2v-frontend --update-env', (err, stream) => {
        stream.on('data', d => process.stdout.write(d)).on('close', () => {
            console.log('PM2 PROCESS STARTED FROM CORRECT DIRECTORY.');
            conn.end();
        });
    });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
