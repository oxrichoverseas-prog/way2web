const { Client } = require('ssh2');

const conn = new Client();
const cmds = "grep -o 'https://way2vidyalaya.in/api' /www/wwwroot/way2vidyalaya.in/frontend/.next/static/chunks/app/universities/page-a5b780ab799006e2.js";

conn.on('ready', () => {
  conn.exec(cmds, (err, stream) => {
    if (err) throw err;
    stream.on('close', (code, signal) => {
      conn.end();
    }).on('data', (data) => {
      process.stdout.write(data);
    }).stderr.on('data', (data) => {
      process.stderr.write(data);
    });
  });
}).connect({
  host: '193.203.162.239',
  port: 22,
  username: 'root',
  password: 'Softurecs@123'
});
