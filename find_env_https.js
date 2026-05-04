const { Client } = require('ssh2');

const conn = new Client();
const cmds = "find /www/wwwroot/way2vidyalaya.in -name '.env*' -exec grep -H 'https://way2vidyalaya.in/api' {} \\;";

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
