const { Client } = require('ssh2');

const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'Softurecs@123' };

const conn = new Client();
conn.on('ready', () => {
  const cmds = [
    'cd /www/wwwroot/way2vidyalaya.in/frontend',
    'echo "=== All CSS files ==="',
    'ls -la .next/static/css/',
    'echo ""',
    'echo "=== Check each CSS file for Tailwind utilities ==="',
    'for f in .next/static/css/*.css; do echo "--- $f ---"; wc -c "$f"; grep -c "display:none" "$f" 2>/dev/null; grep -c "1024px" "$f" 2>/dev/null; grep -c "@media" "$f" 2>/dev/null; echo ""; done',
    'echo ""',
    'echo "=== Search for lg: responsive breakpoint in any CSS ==="',
    'grep -l "63\\.75rem\\|1020px\\|1024px\\|min-width" .next/static/css/*.css 2>/dev/null || echo "NOT FOUND in any CSS"',
    'echo ""',
    'echo "=== Restart PM2 ==="',
    'export PATH=/www/server/nodejs/v22.19.0/bin:$PATH',
    'pm2 restart w2v-frontend --update-env',
    'echo "DONE"'
  ].join('; ');

  conn.exec(cmds, (err, stream) => {
    if (err) throw err;
    stream.on('close', (code) => {
      console.log('\nExit code:', code);
      conn.end();
    }).on('data', (data) => {
      process.stdout.write(data);
    }).stderr.on('data', (data) => {
      process.stderr.write(data);
    });
  });
}).connect(VPS);
