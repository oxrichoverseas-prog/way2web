const { Client } = require('ssh2');

const conn = new Client();

function exec(cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let out = '';
      stream.on('data', d => out += d.toString());
      stream.stderr.on('data', d => out += d.toString());
      stream.on('close', () => resolve(out));
    });
  });
}

(async () => {
  await new Promise((resolve, reject) => {
    conn.on('ready', resolve).on('error', reject)
      .connect({ host: '193.168.193.175', port: 65002, username: 'u615253054', password: 'Softurecs@123' });
  });
  console.log('=== CONNECTED ===');

  const pub = '/home/u615253054/domains/way2vidyalaya.in/public_html';
  
  // 1. Read the index.php proxy
  console.log('\n=== INDEX.PHP ===');
  console.log(await exec(`cat ${pub}/index.php`));

  // 2. Read the frontend server.js
  console.log('\n=== FRONTEND SERVER.JS ===');
  console.log(await exec(`cat ${pub}/server.js`));

  // 3. Check the public_html server.js (frontend)
  console.log('\n=== FRONTEND/SERVER.JS ===');
  console.log(await exec(`cat ${pub}/frontend/server.js`));

  // 4. Check backend logs
  console.log('\n=== BACKEND LOGS ===');
  console.log(await exec(`cat ${pub}/api/backend_final.log 2>/dev/null | tail -30`));

  // 5. Check frontend logs
  console.log('\n=== FRONTEND LOGS ===');
  console.log(await exec(`cat ${pub}/frontend_final.log 2>/dev/null | tail -30`));

  // 6. Check database connectivity - can we access MySQL?
  console.log('\n=== MYSQL CHECK ===');
  console.log(await exec(`mysql -u u615253054_way2 -p'REzcDHbz#U$_8q3' u615253054_way2 -e "SELECT COUNT(*) as total FROM universities;" 2>&1 | head -10`));

  // 7. Check node binary existence
  console.log('\n=== NODE BINARY ===');
  console.log(await exec(`ls -la /opt/alt/alt-nodejs22/root/usr/bin/node 2>/dev/null; /opt/alt/alt-nodejs22/root/usr/bin/node --version 2>/dev/null`));

  // 8. Check if any node processes are running
  console.log('\n=== RUNNING PROCESSES ===');
  console.log(await exec(`ps aux 2>/dev/null | grep -E 'node|server' | grep -v grep || echo "No node processes"`));

  conn.end();
})().catch(err => { console.error('Error:', err.message); conn.end(); });
