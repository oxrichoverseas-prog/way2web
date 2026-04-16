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
  console.log('Connected! Force rebuilding frontend with inline env...');
  
  // Force set the env variable INLINE during the build command
  // This guarantees Next.js picks it up at build time
  const cmd = [
    'cd /www/wwwroot/way2vidyalaya.in/frontend',
    'rm -rf .next',
    'export NEXT_PUBLIC_API_URL=https://way2vidyalaya.in/api',
    'npm run build',
    'mkdir -p .next/standalone/public .next/standalone/.next/static',
    'cp -r public/* .next/standalone/public/ 2>/dev/null || true',
    'cp -r .next/static/* .next/standalone/.next/static/ 2>/dev/null || true',
    // Verify the build has the correct URL
    'echo "=== VERIFY: localhost count in static chunks ==="',
    'grep -rl "localhost:5000" .next/static/chunks/ 2>/dev/null | wc -l',
    'echo "=== VERIFY: correct URL count in static chunks ==="',
    'grep -rl "way2vidyalaya.in/api" .next/static/chunks/ 2>/dev/null | wc -l',
    'pm2 restart w2v-frontend',
    'echo "=== DONE ==="'
  ].join(' && ');

  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    let out = '';
    stream.on('close', (code) => {
      fs.writeFileSync('rebuild_output.txt', out);
      console.log('Exit code:', code);
      console.log('Last 500 chars:', out.slice(-500));
      conn.end();
    }).on('data', d => { out += d; process.stdout.write('.'); })
      .stderr.on('data', d => { out += d; });
  });
}).connect(config);
