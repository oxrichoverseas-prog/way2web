const { execSync } = require('child_process');

const cmds = [
  'cd /www/wwwroot/way2vidyalaya.in/frontend',
  'echo "Finding all Navbar.tsx files:"',
  'find . -name "Navbar.tsx" -not -path "*/node_modules/*" || echo "none"',
  'echo "Check contents of the built JS chunk for Navbar:"',
  'grep -rn "desktop-flex" .next/server/ || echo "Not in .next/server"',
  'grep -rn "hidden lg:flex" .next/server/ | head -5 || echo "lg:flex not in .next/server"'
].join('; ');

const { Client } = require('ssh2');
const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'Softurecs@123' };
const conn = new Client();
conn.on('ready', () => {
  conn.exec(cmds, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => conn.end()).on('data', data => process.stdout.write(data));
  });
}).connect(VPS);
