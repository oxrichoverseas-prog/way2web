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
    console.log('Connected to SSH');
    conn.exec('mysql -u way2db -pway2db way2db -e "SELECT id, name, slug, logo FROM universities;"', (err, stream) => {
        if (err) throw err;
        let out = '';
        stream.on('close', (code) => {
            console.log('Query finished with code ' + code);
            fs.writeFileSync('db_check.txt', out);
            conn.end();
        }).on('data', d => out += d).stderr.on('data', d => out += d);
    });
}).on('error', err => console.error('Connection error:', err)).connect(config);
