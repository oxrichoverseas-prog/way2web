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
  const cmds = [
    'cat /www/server/panel/vhost/nginx/way2vidyalaya.in.conf',
    'echo "---SEPARATOR---"',
    'curl -s http://127.0.0.1:5000/api/universities | head -c 300'
  ].join(' && ');
  conn.exec(cmds, (err, stream) => {
    if (err) throw err;
    let out = '';
    stream.on('close', () => {
      fs.writeFileSync('nginx_and_api.txt', out);
      console.log('Saved');
      conn.end();
    }).on('data', d => out += d).stderr.on('data', d => out += d);
  });
}).connect(config);
