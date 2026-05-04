const { Client } = require('ssh2');

const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'Softurecs@123' };

const conn = new Client();
conn.on('ready', () => {
  const cmds = [
    'cd /www/wwwroot/way2vidyalaya.in/frontend',
    'echo "=== Next.js built HTML ==="',
    'cat .next/server/app/page.html | grep -o "desktop" || echo "NOT FOUND IN .NEXT"',
    'echo "=== Nginx cache? ==="',
    'ls -la /dev/shm/nginx-cache 2>/dev/null || echo "No nginx cache"',
    'echo "=== PM2 status ==="',
    'pm2 status'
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
