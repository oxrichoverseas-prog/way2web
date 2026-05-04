const { Client } = require('ssh2');
const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'E?b20WZik+AL/1EOxsEx' };
function run(conn, cmd, timeout = 120000) {
  return new Promise((resolve, reject) => {
    console.log(`> ${cmd}`);
    const timer = setTimeout(() => resolve('TIMEOUT'), timeout);
    conn.exec(cmd, (err, stream) => {
      if (err) { clearTimeout(timer); return reject(err); }
      let out = '';
      stream.on('data', d => { out += d; process.stdout.write(d); });
      stream.stderr.on('data', d => { out += d; process.stderr.write(d); });
      stream.on('close', () => { clearTimeout(timer); resolve(out.trim()); });
    });
  });
}
const conn = new Client();
conn.on('ready', async () => {
  const base = '/www/wwwroot/way2vidyalaya.in/frontend';

  // 1. Stop frontend first
  console.log('⏹ Stopping frontend...');
  await run(conn, 'pm2 stop w2v-frontend');

  // 2. Delete ENTIRE .next folder
  console.log('\n🧹 Deleting .next completely...');
  await run(conn, `rm -rf ${base}/.next`);

  // 3. Delete next cache
  await run(conn, `rm -rf ${base}/node_modules/.cache`);

  // 4. Verify source has correct order
  console.log('\n📋 Source order:');
  await run(conn, `grep -n 'UNIVERSITY SCROLL\\|FEATURED UNIVERSITIES\\|FIND YOUR PERFECT' ${base}/src/app/page.tsx`);

  // 5. Full rebuild
  console.log('\n🔨 Full rebuild (this will take ~60s)...\n');
  await run(conn, `cd ${base} && NODE_ENV=production npm run build 2>&1`, 180000);

  // 6. Copy static to standalone
  console.log('\n📦 Copying static assets...');
  await run(conn, `cp -r ${base}/.next/static ${base}/.next/standalone/.next/static`);
  await run(conn, `cp -r ${base}/public ${base}/.next/standalone/public 2>/dev/null || true`);

  // 7. Verify the new build has correct order
  console.log('\n📋 Verifying build output...');
  await run(conn, `grep -o 'Featured Universities\\|Find Your Perfect' ${base}/.next/server/app/index.html | head -4`);

  // 8. Start frontend
  console.log('\n🚀 Starting frontend...');
  await run(conn, 'pm2 start w2v-frontend');
  await new Promise(r => setTimeout(r, 3000));
  await run(conn, 'pm2 list');

  console.log('\n🎉 Done!');
  conn.end();
}).on('error', err => console.error(err.message)).connect(VPS);
