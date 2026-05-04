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
  // Fix line endings on all source files
  console.log('🔧 Fixing line endings...');
  await run(conn, "find /www/wwwroot/way2vidyalaya.in/frontend/src -name '*.ts' -o -name '*.tsx' | xargs sed -i 's/\\r$//'");
  await run(conn, "sed -i 's/\\r$//' /www/wwwroot/way2vidyalaya.in/frontend/tsconfig.json");
  await run(conn, "sed -i 's/\\r$//' /www/wwwroot/way2vidyalaya.in/frontend/next.config.ts");
  console.log('✅ Line endings fixed\n');

  // Rebuild
  console.log('🔨 Building...');
  const result = await run(conn, 'cd /www/wwwroot/way2vidyalaya.in/frontend && npm run build 2>&1 | tail -15');

  if (result.includes('Build failed')) {
    console.log('\n❌ Still failing. Trying npm install first...');
    await run(conn, 'cd /www/wwwroot/way2vidyalaya.in/frontend && npm install 2>&1 | tail -5');
    const r2 = await run(conn, 'cd /www/wwwroot/way2vidyalaya.in/frontend && npm run build 2>&1 | tail -15');
    if (r2.includes('Build failed')) {
      console.log('\n❌ Build failed after npm install too');
    } else {
      await run(conn, 'pm2 restart w2v-frontend');
      console.log('\n🎉 Success!');
    }
  } else {
    await run(conn, 'pm2 restart w2v-frontend');
    console.log('\n🎉 Success!');
  }
  conn.end();
}).on('error', err => console.error(err.message)).connect(VPS);
