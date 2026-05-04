const { Client } = require('ssh2');
const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'E?b20WZik+AL/1EOxsEx' };

function run(conn, cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let out = '';
      stream.on('data', d => out += d);
      stream.stderr.on('data', d => out += d);
      stream.on('close', () => resolve(out.trim()));
    });
  });
}

const conn = new Client();
conn.on('ready', async () => {
  console.log('🔍 FULL VPS SECURITY SCAN\n' + '='.repeat(40));

  // 1. Check for suspicious filenames
  const suspicious = await run(conn, `find /www/wwwroot -not -path "*/node_modules/*" \\( -name "*exploit*" -o -name "*hack*" -o -name "*shell*" -o -name "*backdoor*" -o -name "*malware*" -o -name "*trojan*" -o -name "*password*" -o -name "*credential*" -o -name "*keylog*" -o -name "*phish*" -o -name "*inject*" -o -name "*attack*" -o -name "*.sh" -o -name "*nuclear*" -o -name "*scorched*" -o -name "*kill*" \\) 2>/dev/null`);
  
  const safeIgnore = suspicious.split('\n').filter(f => f && !f.includes('reset-password') && !f.includes('.next/'));
  console.log('\n1️⃣ Suspicious files:', safeIgnore.length === 0 ? '✅ NONE FOUND' : '⚠️ FOUND:');
  if (safeIgnore.length > 0) safeIgnore.forEach(f => console.log('   ❌', f));

  // 2. Check for .js files outside frontend/backend
  const rootJs = await run(conn, `find /www/wwwroot/way2vidyalaya.in -maxdepth 1 -name "*.js" 2>/dev/null`);
  console.log('\n2️⃣ Root .js scripts:', rootJs ? '⚠️ ' + rootJs : '✅ NONE');

  // 3. Check for zip/tar files
  const archives = await run(conn, `find /www/wwwroot/way2vidyalaya.in -maxdepth 1 \\( -name "*.zip" -o -name "*.tar*" -o -name "*.gz" \\) 2>/dev/null`);
  console.log('\n3️⃣ Archive files:', archives ? '⚠️ ' + archives : '✅ NONE');

  // 4. Check for open ports (crypto miners often open extra ports)
  const ports = await run(conn, `ss -tlnp | grep -v "nginx\\|node\\|sshd\\|mysqld\\|aapanel\\|pure-ftpd" | tail -10`);
  console.log('\n4️⃣ Unexpected open ports:', ports ? '⚠️\n' + ports : '✅ NONE');

  // 5. Check for suspicious cron jobs
  const cron = await run(conn, `crontab -l 2>/dev/null`);
  console.log('\n5️⃣ Cron jobs:', cron && !cron.includes('no crontab') ? '⚠️\n' + cron : '✅ CLEAN');

  // 6. Check running processes for anything unusual
  const procs = await run(conn, `ps aux | grep -v "\\[\\|nginx\\|node\\|mysql\\|sshd\\|pm2\\|root.*bash\\|ps aux\\|grep\\|pure-ftpd\\|aapanel\\|BT-Panel\\|python\\|crond\\|rsyslog\\|systemd\\|dbus\\|snap\\|unattend\\|cron\\|login\\|agetty" | tail -10`);
  console.log('\n6️⃣ Unusual processes:', procs.trim() ? '⚠️\n' + procs : '✅ CLEAN');

  // 7. Disk & Memory
  const disk = await run(conn, `df -h / | tail -1 | awk '{print $5 " used (" $3 "/" $2 ")"}'`);
  const mem = await run(conn, `free -m | awk '/Mem/{printf "%d%% used (%dMB/%dMB)", $3/$2*100, $3, $2}'`);
  console.log('\n7️⃣ Disk:', disk);
  console.log('   Memory:', mem);

  // 8. PM2 status
  const pm2 = await run(conn, `pm2 jlist 2>/dev/null`);
  const processes = JSON.parse(pm2);
  const allOnline = processes.every(p => p.pm2_env.status === 'online');
  console.log('\n8️⃣ PM2 Services:', allOnline ? `✅ ALL ONLINE (${processes.length} processes)` : '⚠️ SOME DOWN');

  console.log('\n' + '='.repeat(40));
  console.log(safeIgnore.length === 0 && !rootJs && !archives ? '🟢 VPS IS CLEAN - Should NOT get suspended again!' : '🔴 ISSUES FOUND - Fix needed!');
  
  conn.end();
}).on('error', err => {
  console.error('❌ Error:', err.message);
}).connect(VPS);
