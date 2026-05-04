const { Client } = require('ssh2');

const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'Softurecs@123' };

const conn = new Client();
conn.on('ready', () => {
  const cmds = [
    'cd /www/wwwroot/way2vidyalaya.in',
    'ls -la frontend_fix.zip',
    'echo "=== Checking Navbar.tsx on VPS ==="',
    'grep -n "desktop-flex" frontend/src/components/layout/Navbar.tsx || echo "NOT FOUND"'
  ].join('; ');

  conn.exec(cmds, (err, stream) => {
    if (err) throw err;
    stream.on('close', (code) => {
      conn.end();
    }).on('data', (data) => {
      process.stdout.write(data);
    });
  });
}).connect(VPS);
