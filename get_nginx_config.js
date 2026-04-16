const { Client } = require('ssh2');
const fs = require('fs');
const config = { host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF' };
const conn = new Client();
conn.on('ready', () => {
    let output = '';
    const paths = [
        '/etc/nginx/sites-enabled/way2vidyalaya.in',
        '/etc/nginx/conf.d/way2vidyalaya.in.conf',
        '/www/server/panel/vhost/nginx/way2vidyalaya.in.conf'
    ];
    let current = 0;
    const tryNext = () => {
        if (current >= paths.length) {
            fs.writeFileSync('nginx_full.txt', output);
            conn.end();
            return;
        }
        conn.exec(`cat ${paths[current]}`, (err, stream) => {
            stream.on('data', d => output += d).on('close', (code) => {
                if (code === 0) {
                    fs.writeFileSync('nginx_full.txt', output);
                    conn.end();
                } else {
                    current++;
                    tryNext();
                }
            });
        });
    };
    tryNext();
}).connect(config);
