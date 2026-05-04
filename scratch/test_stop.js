const { Client } = require('ssh2');
const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'E?b20WZik+AL/1EOxsEx' };

const conn = new Client();
conn.on('ready', () => {
  console.log('Connected');
  conn.exec('pm2 stop w2v-frontend', (err, stream) => {
    if (err) throw err;
    stream.on('close', () => {
      console.log('Stopped w2v-frontend');
      conn.exec('curl -I http://localhost:3000', (err, stream) => {
        stream.on('data', d => process.stdout.write(d));
        stream.stderr.on('data', d => process.stderr.write(d));
        stream.on('close', () => {
          conn.exec('pm2 start w2v-frontend', (err, stream) => {
            stream.on('close', () => conn.end());
          });
        });
      });
    });
  });
}).connect(VPS);
