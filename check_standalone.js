const { Client } = require('ssh2');
const conn = new Client();
conn.on('ready', () => {
  conn.exec('ls -la /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/', (err, stream) => {
    if (err) throw err;
    stream.on('close', () => conn.end())
          .on('data', d => process.stdout.write(d))
          .stderr.on('data', d => process.stderr.write(d));
  });
}).connect({ host: '193.203.162.239', port: 22, username: 'root', password: 'Softurecs@123' });
