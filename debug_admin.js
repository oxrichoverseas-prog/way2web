const { Client } = require('ssh2');
const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'E?b20WZik+AL/1EOxsEx' };
function run(conn, cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let out = '';
      stream.on('data', d => { out += d; process.stdout.write(d); });
      stream.stderr.on('data', d => { out += d; process.stderr.write(d); });
      stream.on('close', () => resolve(out.trim()));
    });
  });
}
const conn = new Client();
conn.on('ready', async () => {
  // Check if adminApi exports correctly
  await run(conn, "head -3 /www/wwwroot/way2vidyalaya.in/frontend/src/lib/adminApi.ts");
  console.log('\n---');
  // Check node_modules exists  
  await run(conn, "ls /www/wwwroot/way2vidyalaya.in/frontend/node_modules/.package-lock.json 2>/dev/null && echo 'node_modules exists' || echo 'node_modules MISSING'");
  // Try build with verbose error
  await run(conn, "cd /www/wwwroot/way2vidyalaya.in/frontend && npx next build 2>&1 | grep -B2 'adminApi' | head -10");
  conn.end();
}).on('error', err => console.error(err.message)).connect(VPS);
