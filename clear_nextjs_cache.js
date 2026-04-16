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
  console.log('Connected! Clearing Next.js prerender cache...');
  
  const cmd = [
    'cd /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone',
    // Delete all prerender cache
    'rm -rf .next/cache/*',
    'find .next -name "*.rsc" -delete 2>/dev/null || true',
    'find .next -name "*.html" -path "*/server/app/*" -delete 2>/dev/null || true',
    'find .next -name "*.body" -path "*/server/app/*" -delete 2>/dev/null || true',
    'find .next -name "*.meta" -path "*/server/app/*" -delete 2>/dev/null || true',
    // List what's in server/app/universities
    'echo "=== server/app/universities ==="',
    'ls -la .next/server/app/universities/ 2>/dev/null',
    // Restart PM2
    'pm2 restart w2v-frontend',
    'sleep 3',
    // Test
    'echo "=== HEADERS ==="',
    'curl -s -I https://way2vidyalaya.in/universities 2>/dev/null | grep -i "cache\\|prerender\\|etag"',
    'echo "=== DONE ==="'
  ].join(' && ');

  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    let out = '';
    stream.on('close', () => {
      fs.writeFileSync('cache_clear_output.txt', out);
      console.log(out);
      conn.end();
    }).on('data', d => out += d).stderr.on('data', d => out += d);
  });
}).connect(config);
