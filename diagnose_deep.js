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

  // 1. What's in home directory?
  console.log('\n=== HOME DIR ===');
  console.log(await exec('ls -la ~/ 2>/dev/null'));

  // 2. Find ALL domains directories
  console.log('\n=== DOMAINS DIR ===');
  console.log(await exec('ls -la ~/domains/ 2>/dev/null || echo "No domains dir"'));

  // 3. What's inside the domain directory?
  console.log('\n=== WAY2VIDYALAYA DOMAIN DIR ===');
  console.log(await exec('ls -la ~/domains/way2vidyalaya.in/ 2>/dev/null || echo "Not found"'));

  // 4. Check public_html
  console.log('\n=== PUBLIC_HTML ===');
  console.log(await exec('ls -la ~/domains/way2vidyalaya.in/public_html/ 2>/dev/null || echo "Not found"'));

  // 5. Find server.js files anywhere
  console.log('\n=== FIND SERVER.JS ===');
  console.log(await exec('find ~/ -maxdepth 6 -name "server.js" 2>/dev/null | head -10'));

  // 6. Find any .env files
  console.log('\n=== FIND .ENV ===');
  console.log(await exec('find ~/ -maxdepth 6 -name ".env" 2>/dev/null | head -10'));

  // 7. Check node / npm / pm2 availability
  console.log('\n=== NODE/NPM/PM2 ===');
  console.log(await exec('which node 2>/dev/null || echo "node not found"; node --version 2>/dev/null; which npm 2>/dev/null || echo "npm not found"; which pm2 2>/dev/null || echo "pm2 not found"; ls ~/node_modules/.bin/pm2 2>/dev/null || echo "no local pm2"'));

  // 8. Check NVM
  console.log('\n=== NVM CHECK ===');
  console.log(await exec('export NVM_DIR="$HOME/.nvm"; [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"; which node; node --version; which pm2 2>/dev/null || echo "pm2 not found with nvm"; npm list -g pm2 2>/dev/null || echo "pm2 not globally installed"'));

  // 9. Check all running processes
  console.log('\n=== RUNNING NODE PROCESSES ===');
  console.log(await exec('ps aux | grep -i node 2>/dev/null | grep -v grep || echo "No node processes"'));

  // 10. Check what serves port 80/443
  console.log('\n=== WEB SERVER ===');
  console.log(await exec('ps aux | grep -E "nginx|apache|litespeed|openlitespeed|httpd" 2>/dev/null | grep -v grep | head -5 || echo "No web server found"'));

  // 11. hostinger specific: check .htaccess or Node.js settings
  console.log('\n=== HTACCESS ===');
  console.log(await exec('cat ~/domains/way2vidyalaya.in/public_html/.htaccess 2>/dev/null || echo "No .htaccess"'));

  // 12. Check PATH
  console.log('\n=== PATH ===');
  console.log(await exec('echo $PATH'));

  conn.end();
})().catch(err => { console.error('Error:', err.message); conn.end(); });
