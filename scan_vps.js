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
      stream.on('close', () => resolve(out.trim()));
    });
  });
}

const conn = new Client();
conn.on('ready', async () => {
  console.log('✅ Connected\n');

  // 1. Find the actual project path
  const path = await run(conn, 'find /www/wwwroot -name "package.json" -path "*/backend/*" 2>/dev/null | head -3');
  
  // 2. Check for ANY remaining .js/.sh/.txt files in project root
  await run(conn, 'find /www/wwwroot -maxdepth 2 -name "*.js" -not -path "*/node_modules/*" -not -path "*/frontend/*" -not -path "*/backend/*" 2>/dev/null');
  
  // 3. Check for files with passwords/credentials
  await run(conn, 'find /www/wwwroot -maxdepth 3 -name "*password*" -o -name "*credential*" -o -name "*secret*" -o -name "*hack*" -o -name "*exploit*" -o -name "*shell*" -o -name "*backdoor*" 2>/dev/null | grep -v node_modules');

  // 4. Check for any suspicious scripts
  await run(conn, 'find /www/wwwroot -maxdepth 3 -name "*.sh" 2>/dev/null | grep -v node_modules');

  // 5. Check ClamAV or malware scan logs
  await run(conn, 'cat /www/server/panel/plugin/total_security/log.json 2>/dev/null | tail -20 || echo "No security log found"');
  
  // 6. Check Hostinger malware scanner results
  await run(conn, 'find /tmp -name "*malware*" -o -name "*scan*" 2>/dev/null | head -5');
  await run(conn, 'cat /var/log/imunify360/error.log 2>/dev/null | tail -10 || echo "No imunify log"');

  // 7. Check disk and memory usage
  await run(conn, 'df -h / | tail -1');
  await run(conn, 'free -m | grep Mem');

  console.log('\n\n--- DONE ---');
  conn.end();
}).on('error', err => {
  console.error('❌ Error:', err.message);
}).connect(VPS);
