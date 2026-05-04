const { Client } = require('ssh2');
const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'E?b20WZik+AL/1EOxsEx' };

function run(conn, cmd) {
  return new Promise((resolve) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return resolve();
      stream.on('data', d => process.stdout.write(d));
      stream.stderr.on('data', d => process.stderr.write(d));
      stream.on('close', () => resolve());
    });
  });
}

const conn = new Client();
conn.on('ready', async () => {
  await run(conn, 'pm2 logs w2v-frontend --lines 100 --nostream');
  conn.end();
}).on('error', err => {
  console.error('Error:', err.message);
}).connect(VPS);
