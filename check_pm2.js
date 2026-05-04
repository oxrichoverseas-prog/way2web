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
  // Check how frontend is started by PM2
  console.log('--- PM2 frontend config ---');
  await run(conn, "pm2 show w2v-frontend 2>/dev/null | grep -E 'script|cwd|exec'");

  // Check if standalone mode is used
  console.log('\n--- Standalone folder ---');
  await run(conn, "ls /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/ 2>/dev/null | head -10");

  // Verify page.tsx has correct section order
  console.log('\n--- Section order in deployed page.tsx ---');
  await run(conn, "grep -n 'UNIVERSITY SCROLL\\|FEATURED UNIVERSITIES\\|FIND YOUR PERFECT\\|BROWSE BY STATE' /www/wwwroot/way2vidyalaya.in/frontend/src/app/page.tsx");

  conn.end();
}).on('error', err => console.error(err.message)).connect(VPS);
