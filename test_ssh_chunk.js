const { Client } = require('ssh2');
const conn = new Client();
const config = { host: '193.168.193.175', port: 65002, username: 'u615253054', password: 'Softurecs@123' };

conn.on('ready', () => {
  conn.exec(`ls -la /home/u615253054/domains/way2vidyalaya.in/public_html/.next/static/chunks | grep d13637a34509cae8`, (err, stream) => {
    let out = '';
    stream.on('data', d => out += d);
    stream.on('close', () => { console.log(out || 'DOES NOT EXIST ON SERVER'); conn.end(); });
  });
}).connect(config);
