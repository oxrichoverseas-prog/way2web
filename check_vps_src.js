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
  console.log('--- VPS src structure ---');
  await run(conn, 'find /www/wwwroot/way2vidyalaya.in/frontend/src -type f | sort');
  console.log('\n--- VPS imports in CRMLeadsTab ---');
  await run(conn, "head -5 /www/wwwroot/way2vidyalaya.in/frontend/src/app/admin/components/CRMLeadsTab.tsx");
  conn.end();
}).on('error', err => console.error(err.message)).connect(VPS);
