const { Client } = require('ssh2');

const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'Softurecs@123' };

const conn = new Client();
conn.on('ready', () => {
  const cmds = [
    'cd /www/wwwroot/way2vidyalaya.in/frontend',
    'echo "=== CSS file hash ==="',
    'ls -la .next/static/css/',
    'echo ""',
    'echo "=== .hidden match ==="',
    'grep -oP "\\.hidden\\s*\\{[^}]+\\}" .next/static/css/*.css || echo "NOT FOUND"',
    'echo ""',
    'echo "=== .lg:flex match ==="',
    'grep -oP "\\.lg\\\\:flex\\s*\\{[^}]+\\}" .next/static/css/*.css || echo "NOT FOUND"',
    'echo ""',
    'echo "=== .lg:hidden match ==="',
    'grep -oP "\\.lg\\\\:hidden\\s*\\{[^}]+\\}" .next/static/css/*.css || echo "NOT FOUND"',
    'echo ""',
    'echo "=== .flex match ==="',
    'grep -oP "\\.flex\\s*\\{[^}]+\\}" .next/static/css/*.css || echo "NOT FOUND"'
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
