const { Client } = require('ssh2');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const conn = new Client();
conn.on('ready', () => {
  const cmd = `
    cd /www/wwwroot/way2vidyalaya.in/backend &&
    export NODE_ENV=production &&
    node src/config/seed.js &&
    node seed_all.js
  `;
  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    stream.on('close', (code, signal) => {
      console.log('\\n✅ Execution finished with code ' + code);
      conn.end();
    }).on('data', (data) => {
      process.stdout.write(data);
    }).stderr.on('data', (data) => {
      process.stderr.write(data);
    });
  });
}).connect(config);
