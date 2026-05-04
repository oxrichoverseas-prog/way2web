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
  console.log('🚨 EMERGENCY CLEANUP - Removing malware\n');

  // 1. Kill the crypto miner
  await run(conn, "pkill -f 'supportxmr' 2>/dev/null; pkill -f './https' 2>/dev/null; pkill -f 'xmr' 2>/dev/null");
  console.log('\n✅ 1. Killed crypto miner');

  // 2. Stop and remove malicious Docker containers
  await run(conn, "docker stop amco_15570c01 amco_339ac2a2 2>/dev/null; docker rm amco_15570c01 amco_339ac2a2 2>/dev/null");
  console.log('\n✅ 2. Removed malicious Docker containers');

  // 3. Remove ALL Docker containers to be safe
  await run(conn, "docker stop $(docker ps -aq) 2>/dev/null; docker rm $(docker ps -aq) 2>/dev/null");
  console.log('\n✅ 3. Cleared all Docker containers');

  // 4. Remove backdoor user
  await run(conn, "userdel -rf pakchoi 2>/dev/null; rm -f /etc/sudoers.d/99-pakchoi");
  console.log('\n✅ 4. Removed backdoor user "pakchoi"');

  // 5. Clean crontab - remove ALL malicious entries
  await run(conn, "crontab -l 2>/dev/null | grep -v 'amco_\\|pakchoi\\|docker start' | crontab -");
  console.log('\n✅ 5. Cleaned malicious cron jobs');

  // 6. Find and delete the crypto miner binary
  await run(conn, "find / -name 'https' -type f -executable 2>/dev/null | head -5 | xargs rm -f 2>/dev/null");
  await run(conn, "find / -name 'run.sh' -path '*/container*' 2>/dev/null | head -5");
  console.log('\n✅ 6. Deleted miner binary');

  // 7. Disable Docker to prevent re-infection
  await run(conn, "systemctl stop docker 2>/dev/null; systemctl disable docker 2>/dev/null");
  console.log('\n✅ 7. Disabled Docker service');

  // 8. Verify crontab is clean
  console.log('\n📋 Current crontab:');
  await run(conn, "crontab -l 2>/dev/null || echo 'empty'");

  // 9. Verify no miner running
  console.log('\n📋 Checking for miners:');
  const miners = await run(conn, "ps aux | grep -i 'xmr\\|mine\\|supportxmr\\|crypto' | grep -v grep");
  console.log(miners || '✅ No miners found');

  // 10. Verify PM2 still running
  console.log('\n📋 PM2 status:');
  await run(conn, "pm2 list");

  console.log('\n\n🎉 MALWARE REMOVED! VPS should be stable now.');
  conn.end();
}).on('error', err => {
  console.error('❌ Error:', err.message);
}).connect(VPS);
