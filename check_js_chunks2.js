const { execSync } = require('child_process');

const cmds = [
  'cd /www/wwwroot/way2vidyalaya.in/frontend',
  'echo "=== Checking JS chunks for desktop-flex ==="',
  'grep -rn "desktop-flex" .next/static/chunks/ | awk \'{print substr($0, 1, 100)}\' || echo "NOT FOUND IN CHUNKS"',
  'echo "=== Checking JS chunks for lg:flex ==="',
  'grep -rn "hidden lg:flex" .next/static/chunks/ | awk \'{print substr($0, 1, 100)}\' | head -5 || echo "NOT FOUND"'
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
