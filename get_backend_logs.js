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
  conn.exec('pm2 logs w2v-backend --lines 50 --nostream --raw', (err, stream) => {
    let out = '';
    stream.on('close', () => {
      fs.writeFileSync('backend_logs.txt', out);
      console.log('Saved to backend_logs.txt');
      conn.end();
    }).on('data', d => out += d).stderr.on('data', d => out += d);
  });
}).connect(config);
