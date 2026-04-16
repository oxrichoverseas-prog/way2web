const { Client } = require('ssh2');
const conn = new Client();
const config = { host: '193.168.193.175', port: 65002, username: 'u615253054', password: 'Softurecs@123' };

const remotePath = '/home/u615253054/domains/way2vidyalaya.in/public_html';

conn.on('ready', () => {
  conn.exec(`grep -ri "localhost:" ${remotePath}/.next/server`, (err, stream) => {
    let out = '';
    stream.on('data', d => out += d);
    stream.on('close', () => { console.log(out || 'NO LOCALHOST IN SERVER CHUNKS!'); conn.end(); });
  });
}).connect(config);
