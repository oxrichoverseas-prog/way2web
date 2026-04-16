const { Client } = require('ssh2');
const fs = require('fs');
const conn = new Client();
conn.on('ready', () => {
    let output = '';
    conn.exec('cat /www/wwwroot/way2vidyalaya.in/frontend/.next/server/app/page.html | head -n 50', (err, stream) => {
        stream.on('data', d => output += d).on('close', () => {
            fs.writeFileSync('remote_html_check.txt', output);
            conn.end();
        });
    });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
