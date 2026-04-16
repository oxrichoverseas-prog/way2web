const { Client } = require('ssh2');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const conn = new Client();
conn.on('ready', () => {
  conn.exec('pm2 list && echo "---" && ls -la /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/ | head -20', (err, stream) => {
    if (err) throw err;
    let output = '';
    stream.on('close', () => {
      console.log(output);
      conn.end();
    }).on('data', data => {
      output += data.toString();
    }).stderr.on('data', data => {
      output += data.toString();
    });
  });
}).connect(config);
