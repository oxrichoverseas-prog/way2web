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
  const base = '/www/wwwroot/way2vidyalaya.in/frontend';

  // 1. Rebuild
  console.log('🔨 Building frontend...\n');
  await run(conn, `cd ${base} && npm run build 2>&1 | tail -10`);

  // 2. Copy static files to standalone (required for standalone mode)
  console.log('\n📦 Copying static assets to standalone...');
  await run(conn, `cp -r ${base}/.next/static ${base}/.next/standalone/.next/static`);
  await run(conn, `cp -r ${base}/public ${base}/.next/standalone/public 2>/dev/null || true`);
  console.log('✅ Static assets copied');

  // 3. Restart PM2
  console.log('\n🔄 Restarting frontend...');
  await run(conn, 'pm2 restart w2v-frontend');
  
  // Wait for startup
  await new Promise(r => setTimeout(r, 5000));
  await run(conn, 'pm2 list');

  console.log('\n🎉 Deployed with standalone rebuild!');
  conn.end();
}).on('error', err => console.error(err.message)).connect(VPS);
