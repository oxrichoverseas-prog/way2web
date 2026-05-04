const { Client } = require('ssh2');
const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'E?b20WZik+AL/1EOxsEx' };

function run(conn, cmd) {
  return new Promise((resolve, reject) => {
    console.log(`> ${cmd}`);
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
  console.log('✅ Connected\n');
  const base = '/www/wwwroot/way2vidyalaya.in';

  // Delete all zip files
  await run(conn, `rm -f ${base}/*.zip`);
  
  // Delete old backup folders
  await run(conn, `rm -rf ${base}/frontend_old_* ${base}/frontend_last_backup`);
  
  // Delete loose files that shouldn't be in root
  await run(conn, `rm -f ${base}/next.config.ts ${base}/package.json ${base}/index.html`);
  
  // Keep only: backend, frontend, 404.html, 502.html
  await run(conn, `ls -la ${base}/`);

  console.log('\n✅ Server fully cleaned!');
  conn.end();
}).on('error', err => {
  console.error('❌ Error:', err.message);
}).connect(VPS);
