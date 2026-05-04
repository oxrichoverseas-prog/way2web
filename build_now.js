const { Client } = require('ssh2');

const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'Softurecs@123' };

const conn = new Client();
conn.on('ready', () => {
  const cmds = [
    'cd /www/wwwroot/way2vidyalaya.in/frontend',
    'export PATH=/www/server/nodejs/v22.19.0/bin:$PATH',
    'echo "=== Verify packages ==="',
    'ls node_modules/tailwindcss/package.json 2>/dev/null && echo "tailwindcss: OK" || echo "tailwindcss: MISSING"',
    'ls node_modules/@tailwindcss/postcss/ 2>/dev/null && echo "@tailwindcss/postcss: OK" || echo "@tailwindcss/postcss: MISSING"',
    'echo "=== Clean & Build ==="',
    'rm -rf .next node_modules/.cache',
    'npm run build 2>&1',
    'echo "=== Check CSS output ==="',
    'wc -c .next/static/css/*.css',
    'grep -c "display:none" .next/static/css/*.css || true',
    'grep -c "1024px" .next/static/css/*.css || true',
    'echo "=== Restart ==="',
    'pm2 restart w2v-frontend --update-env',
    'echo "=== DONE ==="'
  ].join(' && ');

  conn.exec(cmds, (err, stream) => {
    if (err) throw err;
    stream.on('close', (code) => {
      console.log('Exit code:', code);
      conn.end();
    }).on('data', (data) => {
      process.stdout.write(data);
    }).stderr.on('data', (data) => {
      process.stderr.write(data);
    });
  });
}).connect(VPS);
