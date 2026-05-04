const { Client } = require('ssh2');

const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'Softurecs@123' };

const conn = new Client();
conn.on('ready', () => {
  const cmds = [
    'echo "=== Check Cloudflare API Keys ==="',
    'grep -i "cloudflare" /www/wwwroot/way2vidyalaya.in/frontend/.env* || true',
    'grep -i "cloudflare" /www/wwwroot/way2vidyalaya.in/backend/.env* || true',
    'echo "=== Clear Nginx Cache (if any) ==="',
    'rm -rf /www/server/nginx/proxy_cache_dir/*',
    'rm -rf /www/server/nginx/proxy_temp_dir/*',
    'nginx -s reload'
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
