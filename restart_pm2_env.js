const { Client } = require('ssh2');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const conn = new Client();
conn.on('ready', () => {
  conn.exec('cd /www/wwwroot/way2vidyalaya.in/backend && pm2 restart w2v-backend --update-env', (err, stream) => {
    if (err) throw err;
    stream.on('close', () => {
      console.log('PM2 backend restarted!');
      conn.end();
    }).on('data', d => process.stdout.write(d)).stderr.on('data', d => process.stderr.write(d));
  });
}).connect(config);
