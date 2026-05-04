const { Client } = require('ssh2');

const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'Softurecs@123' };

const conn = new Client();
conn.on('ready', () => {
  const cmds = [
    'cd /www/wwwroot/way2vidyalaya.in/frontend',
    'echo "=== Checking page.tsx for Navbar ==="',
    'grep -i "navbar" src/app/page.tsx || echo "Not in page.tsx"',
    'echo "=== Find all files with Navbar import ==="',
    'grep -rn "Navbar" src/ || echo "No Navbar references"'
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
