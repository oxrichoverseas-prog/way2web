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
  conn.exec('ls -la /www/wwwroot', (err, stream) => {
    let out = '';
    stream.on('close', () => {
      fs.writeFileSync('remote_ls_www.txt', out);
      conn.end();
    }).on('data', d => out += d);
  });
}).connect(config);
