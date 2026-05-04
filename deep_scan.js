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
  console.log('🔍 DEEP MALWARE INVESTIGATION\n' + '='.repeat(50));

  // 1. Check ALL cron jobs (all users)
  console.log('\n--- ALL CRONTABS (all users) ---');
  await run(conn, 'for u in $(cut -f1 -d: /etc/passwd); do c=$(crontab -u $u -l 2>/dev/null); if [ -n "$c" ]; then echo "USER: $u"; echo "$c"; echo "---"; fi; done');

  // 2. Check system cron directories
  console.log('\n--- /etc/cron.d/ ---');
  await run(conn, 'ls -la /etc/cron.d/ 2>/dev/null');
  await run(conn, 'cat /etc/cron.d/* 2>/dev/null | grep -v "^#"');

  // 3. Check /etc/crontab
  console.log('\n--- /etc/crontab ---');
  await run(conn, 'cat /etc/crontab | grep -v "^#"');

  // 4. Check SSH authorized keys (backdoor access)
  console.log('\n--- SSH AUTHORIZED KEYS ---');
  await run(conn, 'cat /root/.ssh/authorized_keys 2>/dev/null || echo "none"');
  await run(conn, 'find /home -name "authorized_keys" 2>/dev/null -exec echo "FILE: {}" \\; -exec cat {} \\;');

  // 5. Check for malicious systemd services
  console.log('\n--- SUSPICIOUS SYSTEMD SERVICES ---');
  await run(conn, 'systemctl list-units --type=service --state=running | grep -v "ssh\\|nginx\\|mysql\\|maria\\|pm2\\|cron\\|systemd\\|dbus\\|snap\\|unattend\\|journal\\|network\\|login\\|user@\\|polkit\\|rsyslog\\|ftp\\|getty\\|container\\|php\\|postfix\\|uuid\\|BT\\|resolved"');

  // 6. Check for containerd still running (re-spawns docker malware)  
  console.log('\n--- CONTAINERD STATUS ---');
  await run(conn, 'systemctl is-active containerd docker 2>/dev/null');

  // 7. Check /tmp and /var/tmp for malware
  console.log('\n--- /tmp suspicious files ---');
  await run(conn, 'find /tmp /var/tmp /dev/shm -type f 2>/dev/null | head -20');

  // 8. Check for hidden users
  console.log('\n--- USERS WITH SHELL ACCESS ---');
  await run(conn, 'grep -v "nologin\\|false\\|sync\\|halt\\|shutdown" /etc/passwd');

  // 9. Check rc.local or init scripts
  console.log('\n--- STARTUP SCRIPTS ---');
  await run(conn, 'cat /etc/rc.local 2>/dev/null; ls /etc/init.d/ | grep -v "README\\|ssh\\|nginx\\|mysql\\|cron\\|rsyslog\\|udev\\|procps\\|kmod\\|apparmor\\|ufw\\|unattend\\|hwclock\\|keyboard\\|console" 2>/dev/null');

  // 10. Check docker images still present
  console.log('\n--- DOCKER IMAGES ---');
  await run(conn, 'docker images 2>/dev/null || echo "docker disabled"');

  console.log('\n\n' + '='.repeat(50));
  conn.end();
}).on('error', err => {
  console.error('❌ Error:', err.message);
}).connect(VPS);
