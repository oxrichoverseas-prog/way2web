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
  conn.exec('cat /www/wwwroot/way2vidyalaya.in/frontend/.env.production 2>&1 && echo "---" && cat /www/wwwroot/way2vidyalaya.in/frontend/.env 2>&1 && echo "---" && cat /www/wwwroot/way2vidyalaya.in/frontend/.env.local 2>&1', (err, stream) => {
    if (err) throw err;
    let out = '';
    stream.on('close', () => {
      fs.writeFileSync('remote_env.txt', out);
      console.log('Saved');
      conn.end();
    }).on('data', d => out += d).stderr.on('data', d => out += d);
  });
}).connect(config);
