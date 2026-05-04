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
  // Check what site_total actually is
  console.log('--- What is site_total? ---');
  await run(conn, 'file /www/server/site_total/site_total 2>/dev/null');
  await run(conn, 'ls -la /www/server/site_total/ 2>/dev/null');
  await run(conn, 'strings /www/server/site_total/site_total 2>/dev/null | grep -i "mine\\|xmr\\|pool\\|crypto\\|monero" | head -5');

  // It's an aaPanel service - check if legitimate
  await run(conn, 'md5sum /www/server/site_total/site_total 2>/dev/null');

  // Final full process check
  console.log('\n--- ALL PROCESSES ---');
  await run(conn, "ps aux --sort=-%mem | head -15");

  // Verify containerd is truly stopped
  console.log('\n--- Service status ---');
  await run(conn, 'systemctl is-active containerd; systemctl is-enabled containerd');
  await run(conn, 'systemctl is-active docker; systemctl is-enabled docker');

  conn.end();
}).on('error', err => {
  console.error('❌ Error:', err.message);
}).connect(VPS);
