const { Client } = require('ssh2');
const conn = new Client();
const config = { host: '193.168.193.175', port: 65002, username: 'u615253054', password: 'Softurecs@123' };

conn.on('ready', () => {
  conn.exec(`curl -s http://127.0.0.1:3000 | grep "localhost"`, (err, stream) => {
    let out = '';
    stream.on('data', d => out += d);
    stream.on('close', () => { console.log(out || 'NO LOCALHOST IN NEXTJS HTML!'); conn.end(); });
  });
}).connect(config);
