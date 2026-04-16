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
  conn.sftp((err, sftp) => {
    if (err) throw err;
    sftp.readFile('/www/server/panel/vhost/nginx/way2vidyalaya.in.conf', 'utf8', (err, data) => {
      if (err) throw err;
      fs.writeFileSync('nginx_way2vidyalaya.txt', data);
      console.log('✅ File downloaded');
      conn.end();
    });
  });
}).connect(config);
