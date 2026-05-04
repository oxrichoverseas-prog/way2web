const { Client } = require('ssh2');
const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'E?b20WZik+AL/1EOxsEx' };

const conn = new Client();
conn.on('ready', () => {
  console.log('Connected');
  conn.exec('curl -s https://way2vidyalaya.in | grep -o "rLjxzgHMSTVCU4gP8jRh5" || echo "NOT FOUND 1"', (err, stream) => {
    stream.on('data', d => process.stdout.write(d));
    stream.on('close', () => {
      conn.exec('curl -s https://way2vidyalaya.in | grep -o "jBjTMWA78WPcw0hf1wfSL" || echo "NOT FOUND 2"', (err, stream) => {
        stream.on('data', d => process.stdout.write(d));
        stream.on('close', () => conn.end());
      });
    });
  });
}).connect(VPS);
