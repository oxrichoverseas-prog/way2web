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
    node -e "require('dotenv').config(); console.log(process.env.DB_DIALECT); const db = require('./src/config/database'); console.log(db.config.dialect);"
  `;
  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    stream.on('close', (code, signal) => {
      conn.end();
    }).on('data', (data) => {
      process.stdout.write(data);
    }).stderr.on('data', (data) => {
      process.stderr.write(data);
    });
  });
}).connect(config);
