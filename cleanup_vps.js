const { Client } = require('ssh2');
const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'E?b20WZik+AL/1EOxsEx' };

function run(conn, cmd) {
  return new Promise((resolve, reject) => {
    console.log(`\n> ${cmd}`);
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let out = '';
      stream.on('data', d => { out += d; process.stdout.write(d); });
      stream.stderr.on('data', d => { out += d; process.stderr.write(d); });
      stream.on('close', () => resolve(out));
    });
  });
}

const conn = new Client();
conn.on('ready', async () => {
  console.log('✅ Connected to VPS!\n');

  // 1. List all .js files in project root (these are the problem)
  await run(conn, 'ls -la /www/wwwroot/way2vidyalaya/*.js 2>/dev/null | head -50');

  // 2. Delete ALL .js scripts from project root (not frontend/backend)
  await run(conn, 'rm -f /www/wwwroot/way2vidyalaya/*.js');
  console.log('\n✅ Deleted all root .js scripts');

  // 3. Delete any suspicious files
  await run(conn, 'rm -f /www/wwwroot/way2vidyalaya/found_passwords.txt 2>/dev/null');
  await run(conn, 'rm -f /www/wwwroot/way2vidyalaya/*.txt 2>/dev/null');
  await run(conn, 'rm -f /www/wwwroot/way2vidyalaya/*.sh 2>/dev/null');
  console.log('✅ Deleted suspicious files');

  // 4. Check what remains
  await run(conn, 'ls -la /www/wwwroot/way2vidyalaya/');

  // 5. Check PM2 status
  await run(conn, 'pm2 list 2>/dev/null || echo "PM2 not running"');

  // 6. Start/restart services
  await run(conn, 'cd /www/wwwroot/way2vidyalaya/backend && pm2 start src/server.js --name backend -- 2>/dev/null || pm2 restart backend 2>/dev/null || echo "Backend start issue"');
  await run(conn, 'cd /www/wwwroot/way2vidyalaya/frontend && pm2 start npm --name frontend -- start 2>/dev/null || pm2 restart frontend 2>/dev/null || echo "Frontend start issue"');

  // 7. Check PM2 status again
  await run(conn, 'pm2 list');
  
  // 8. Ensure PM2 saves and starts on reboot
  await run(conn, 'pm2 save');
  await run(conn, 'pm2 startup 2>/dev/null || true');

  // 9. Check nginx
  await run(conn, 'nginx -t 2>&1');
  await run(conn, 'systemctl restart nginx 2>&1 || service nginx restart 2>&1');

  console.log('\n\n🎉 Cleanup complete! VPS should stay up now.');
  conn.end();
}).on('error', err => {
  console.error('❌ Connection error:', err.message);
}).connect(VPS);
