const { Client } = require('ssh2');
const fs = require('fs');
const conn = new Client();
conn.on('ready', () => {
    const commands = [
        'pm2 stop w2v-frontend',
        'rm -rf /www/wwwroot/way2vidyalaya.in/frontend/.next',
        'cd /www/wwwroot/way2vidyalaya.in/frontend && npm run build',
        'cd /www/wwwroot/way2vidyalaya.in/frontend && cp -r public .next/standalone/',
        'cd /www/wwwroot/way2vidyalaya.in/frontend && mkdir -p .next/standalone/.next/static && cp -r .next/static/* .next/standalone/.next/static/',
        'pm2 restart w2v-frontend'
    ];
    let current = 0;
    const runNext = () => {
        if (current >= commands.length) {
            console.log('FINAL DEPLOY COMPLETED');
            conn.end();
            return;
        }
        console.log(`Step ${current + 1}/${commands.length}: ${commands[current]}`);
        conn.exec(commands[current], (err, stream) => {
            stream.on('data', d => process.stdout.write(d)).on('close', (code) => {
                if (code !== 0 && current === 0) { /* ignore stop fail */ }
                current++;
                runNext();
            });
        });
    };
    runNext();
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
