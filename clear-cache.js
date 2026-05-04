const { Client } = require('ssh2');

const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'E?b20WZik+AL/1EOxsEx' };

function run(conn, cmd) {
  return new Promise((resolve) => {
    console.log(`> ${cmd}`);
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
  console.log('Connected to VPS.');
  await run(conn, 'rm -rf /var/cache/nginx/* 2>/dev/null');
  await run(conn, 'rm -rf /www/server/nginx/cache/* 2>/dev/null');
  await run(conn, 'systemctl restart nginx 2>/dev/null || service nginx restart');
  console.log('Cache cleared successfully!');
  conn.end();
}).on('error', err => {
  console.error('Error:', err.message);
}).connect(VPS);
