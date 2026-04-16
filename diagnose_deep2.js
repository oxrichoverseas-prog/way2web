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

  // 1. Read index.php
  console.log('\n=== INDEX.PHP ===');
  console.log(await exec(`cat ${pub}/index.php`));

  // 2. Read server.js (the main one)
  console.log('\n=== PUBLIC_HTML SERVER.JS ===');
  console.log(await exec(`cat ${pub}/server.js`));

  // 3. Read api directory
  console.log('\n=== API DIRECTORY ===');
  console.log(await exec(`ls -la ${pub}/api/`));

  // 4. Read api/src/server.js
  console.log('\n=== API/SRC/SERVER.JS (first 50 lines) ===');
  console.log(await exec(`head -50 ${pub}/api/src/server.js 2>/dev/null`));

  // 5. Read api .env
  console.log('\n=== API/.ENV ===');
  console.log(await exec(`cat ${pub}/api/.env`));

  // 6. Check api/uploads for logos
  console.log('\n=== API UPLOADS ===');
  console.log(await exec(`ls ${pub}/api/uploads/ 2>/dev/null || echo "No uploads"`));
  console.log(await exec(`ls ${pub}/api/uploads/university-logos/ 2>/dev/null | head -10 || echo "No logos dir"`));

  // 7. Check images directory
  console.log('\n=== IMAGES DIR ===');
  console.log(await exec(`ls ${pub}/images/ 2>/dev/null`));

  // 8. Check public directory
  console.log('\n=== PUBLIC DIR ===');
  console.log(await exec(`ls -la ${pub}/public/ 2>/dev/null`));

  // 9. Check frontend directory
  console.log('\n=== FRONTEND DIR ===');
  console.log(await exec(`ls -la ${pub}/frontend/ 2>/dev/null`));

  // 10. Check .next directory contents
  console.log('\n=== .NEXT DIR ===');
  console.log(await exec(`ls ${pub}/.next/ 2>/dev/null`));

  // 11. Check if PHP can run node
  console.log('\n=== PHP VERSION ===');
  console.log(await exec(`php -v 2>/dev/null | head -1`));

  // 12. Check node availability through hostinger
  console.log('\n=== HOSTINGER NODE ===');
  console.log(await exec(`ls /opt/alt/*/bin/node 2>/dev/null; ls /usr/local/lsws/fcgi-bin/lsnode* 2>/dev/null; which lsnode 2>/dev/null; cat ${pub}/start_live.sh 2>/dev/null`));

  // 13. Check watchdog
  console.log('\n=== WATCHDOG ===');
  console.log(await exec(`cat ${pub}/watchdog.sh 2>/dev/null`));

  // 14. Check crontab
  console.log('\n=== CRONTAB ===');
  console.log(await exec(`crontab -l 2>/dev/null`));

  conn.end();
})().catch(err => { console.error('Error:', err.message); conn.end(); });
