const { Client } = require('ssh2');
const fs = require('fs');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const conn = new Client();
conn.on('ready', () => {
    console.log('SSH Connected');
    conn.exec('cat /www/server/panel/vhost/nginx/way2vidyalaya.in.conf', (err, stream) => {
        if (err) throw err;
        let out = '';
        stream.on('close', (code) => {
            console.log('Read finished with code ' + code);
            fs.writeFileSync('nginx_config.txt', out);
            conn.end();
        }).on('data', d => out += d).stderr.on('data', d => out += d);
    });
}).connect(config);
