const { Client } = require('ssh2');
const fs = require('fs');

const conn = new Client();
conn.on('ready', () => {
    conn.sftp((err, sftp) => {
        const local = 'frontend_standalone_deploy.zip';
        const remote = '/www/wwwroot/way2vidyalaya.in/standalone_v1.zip';
        console.log('📤 Uploading ZIP...');
        sftp.fastPut(local, remote, { concurrency: 16 }, (err) => {
            if (err) throw err;
            console.log('✅ ZIP uploaded. UNZIPPING and PORT-SWITCHING...');
            conn.exec('rm -rf /www/wwwroot/way2vidyalaya.in/v1_temp && mkdir -p /www/wwwroot/way2vidyalaya.in/v1_temp && unzip -o /www/wwwroot/way2vidyalaya.in/standalone_v1.zip -d /www/wwwroot/way2vidyalaya.in/v1_temp && pm2 stop w2v-frontend; fuser -k 3001/tcp; cd /www/wwwroot/way2vidyalaya.in/v1_temp && PORT=3001 pm2 start server.js --name w2v-frontend --update-env', (e, s) => {
                s.on('data', d => process.stdout.write(d)).on('close', () => {
                   console.log('🚀 DEPLOYED ON PORT 3001 IN v1_temp DIRECTORY.');
                   conn.end();
                });
            });
        });
    });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
