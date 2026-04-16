const { Client } = require('ssh2');
const fs = require('fs');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const conn = new Client();
conn.on('ready', () => {
  console.log('Connected! Purging all caches...');
  
  const cmd = [
    // 1. Remove all Nginx proxy cache
    'rm -rf /var/cache/nginx/* 2>/dev/null || true',
    'rm -rf /www/server/nginx/proxy_cache_dir/* 2>/dev/null || true',
    // 2. Remove no-cache headers from nginx config for frontend and add aggressive no-cache
    // 3. Restart nginx completely (not just reload)
    'systemctl restart nginx || nginx -s stop && nginx',
    // 4. Restart frontend PM2
    'pm2 restart w2v-frontend',
    // 5. Clear Next.js .next/cache
    'rm -rf /www/wwwroot/way2vidyalaya.in/frontend/.next/cache/* 2>/dev/null || true',
    'rm -rf /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/.next/cache/* 2>/dev/null || true',
    // 6. Wait and verify
    'sleep 3',
    'curl -s -I https://way2vidyalaya.in/universities 2>/dev/null | head -20',
    'echo "=== DONE ==="'
  ].join(' && ');

  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    let out = '';
    stream.on('close', () => {
      fs.writeFileSync('purge_output.txt', out);
      console.log(out);
      conn.end();
    }).on('data', d => out += d).stderr.on('data', d => out += d);
  });
}).connect(config);
