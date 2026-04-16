const { Client } = require('ssh2');
const conn = new Client();
conn.on('ready', () => {
    conn.exec('echo "YES-I-AM-HERE" > /www/wwwroot/way2vidyalaya.in/iamhere.txt', (err, stream) => {
        stream.on('data', d => process.stdout.write(d)).on('close', () => {
            console.log('FILE CREATED.');
            conn.end();
        });
    });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
