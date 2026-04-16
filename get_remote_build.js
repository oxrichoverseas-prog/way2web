const { Client } = require('ssh2');
const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};
const conn = new Client();
conn.on('ready', () => {
  conn.exec(`cd /www/wwwroot/way2vidyalaya.in/frontend && npm run build`, (err, stream) => {
    if (err) throw err;
    stream.on('close', (code) => {
      console.log('Exited', code);
      conn.end();
    }).on('data', data => process.stdout.write(data))
      .stderr.on('data', data => process.stderr.write(data));
  });
}).connect(config);
