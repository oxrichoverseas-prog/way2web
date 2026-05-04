const { Client } = require('ssh2');
const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'E?b20WZik+AL/1EOxsEx' };
function run(conn, cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let out = '';
      stream.on('data', d => { out += d; process.stdout.write(d); });
      stream.stderr.on('data', d => out += d);
      stream.on('close', () => resolve(out.trim()));
    });
  });
}
const conn = new Client();
conn.on('ready', async () => {
  await run(conn, 'ls -la /www/wwwroot/way2vidyalaya.in/frontend/src/lib/');
  await run(conn, 'cat /www/wwwroot/way2vidyalaya.in/frontend/tsconfig.json | grep -A5 paths');
  conn.end();
}).on('error', err => console.error(err.message)).connect(VPS);
