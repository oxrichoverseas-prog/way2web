const { Client } = require('ssh2');
const conn = new Client();
conn.on('ready', () => {
    const commands = [
        'pm2 stop w2v-frontend',
        'fuser -k 3001/tcp', 
        'rm -rf /www/wwwroot/way2vidyalaya.in/frontend/.next',
        'rm -rf /root/.next/cache', 
        'mkdir -p /www/wwwroot/way2vidyalaya.in/frontend', 
        'cd /www/wwwroot/way2vidyalaya.in/frontend && npm run build',
        'cd /www/wwwroot/way2vidyalaya.in/frontend && cp -r public .next/standalone/',
        'cd /www/wwwroot/way2vidyalaya.in/frontend && cp -r .next/static .next/standalone/.next/',
        'PORT=3001 pm2 start /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/server.js --name w2v-frontend --update-env',
        'systemctl reload nginx'
    ];
    let current = 0;
    const run = () => {
        if (current >= commands.length) {
            console.log('ULTIMATE RESET COMPLETED');
            conn.end();
            return;
        }
        console.log(`Step ${current + 1}/${commands.length}: ${commands[current]}`);
        conn.exec(commands[current], (err, stream) => {
            stream.on('data', d => process.stdout.write(d)).on('close', (code) => {
                current++;
                run();
            });
        });
    };
    run();
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
