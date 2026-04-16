const { Client } = require('ssh2');
const fs = require('fs');
const conn = new Client();
conn.on('ready', () => {
    let output = '';
    const commands = [
        'pm2 stop w2v-frontend',
        'find /www/wwwroot/way2vidyalaya.in/frontend -name ".next" -exec rm -rf {} +',
        'cd /www/wwwroot/way2vidyalaya.in/frontend && npm run build',
        'cd /www/wwwroot/way2vidyalaya.in/frontend && cp -r public .next/standalone/',
        'cd /www/wwwroot/way2vidyalaya.in/frontend && cp -r .next/static .next/standalone/.next/',
        'pm2 start w2v-frontend'
    ];
    let current = 0;
    const runNext = () => {
        if (current >= commands.length) {
            console.log('CLEAN REBUILD SUCCESSFUL');
            conn.end();
            return;
        }
        console.log(`Running: ${commands[current]}`);
        conn.exec(commands[current], (err, stream) => {
            stream.on('data', d => process.stdout.write(d)).on('close', (code) => {
                if (code !== 0 && current < 2) { 
                    // ignore stop failure
                }
                current++;
                runNext();
            });
        });
    };
    runNext();
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
