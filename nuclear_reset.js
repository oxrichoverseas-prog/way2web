const { Client } = require('ssh2');
const fs = require('fs');
const conn = new Client();
conn.on('ready', () => {
    const commands = [
        'pm2 stop w2v-frontend',
        'rm -rf /www/wwwroot/way2vidyalaya.in/frontend/.next',
        'rm -rf /root/.npm/_cacache', // clear npm cache just in case
        'cd /www/wwwroot/way2vidyalaya.in/frontend && npm run build',
        'cd /www/wwwroot/way2vidyalaya.in/frontend && cp -r public .next/standalone/',
        'cd /www/wwwroot/way2vidyalaya.in/frontend && cp -r .next/static .next/standalone/.next/',
        'pm2 restart w2v-frontend',
        'systemctl restart nginx'
    ];
    let current = 0;
    const runNext = () => {
        if (current >= commands.length) {
            console.log('RESET COMPLETED');
            conn.end();
            return;
        }
        console.log(`Step ${current + 1}/${commands.length}: ${commands[current]}`);
        conn.exec(commands[current], (err, stream) => {
            stream.on('data', d => process.stdout.write(d)).on('close', (code) => {
                current++;
                runNext();
            });
        });
    };
    runNext();
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
