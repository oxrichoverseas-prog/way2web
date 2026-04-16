const { Client } = require('ssh2');
const fs = require('fs');
const conn = new Client();
conn.on('ready', () => {
    conn.exec('rm -rf /www/wwwroot/way2vidyalaya.in/frontend/src && mkdir -p /www/wwwroot/way2vidyalaya.in/frontend/src', (err, stream) => {
        stream.on('close', () => {
            console.log('SRC CLEANED. READY TO UPLOAD FRESH SRC.');
            conn.end();
        });
    });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
