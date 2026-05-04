const { Client } = require('ssh2');

const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'Softurecs@123' };

const conn = new Client();
conn.on('ready', () => {
  const cmds = [
    'cd /www/wwwroot/way2vidyalaya.in/frontend',
    'export PATH=/www/server/nodejs/v22.19.0/bin:$PATH',
    'echo "=== globals.css first 5 lines ==="',
    'head -5 src/app/globals.css',
    'echo ""',
    'echo "=== Check if .next exists ==="',
    'ls -la .next/static/css/ 2>/dev/null || echo "NO CSS DIR"',
    'echo ""',
    'echo "=== Attempting build with full output ==="',
    'rm -rf .next node_modules/.cache',
    'npm run build 2>&1 | tail -60'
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
