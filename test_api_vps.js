const { Client } = require('ssh2');

const conn = new Client();
const cmds = "curl -s 'http://localhost:5000/api/universities?limit=100&sort=ranking'";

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
