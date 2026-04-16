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
  console.log('Connected! Comprehensive check...');
  
  const cmds = [
    // Check static chunks in standalone dir (this is what's actually served)
    'echo "=== STANDALONE STATIC localhost:5000 ==="',
    'grep -rl "localhost:5000" /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/.next/static/ 2>/dev/null | wc -l',
    'echo "=== STANDALONE STATIC way2vidyalaya.in/api ==="',
    'grep -rl "way2vidyalaya.in/api" /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/.next/static/ 2>/dev/null | wc -l',
    // Check difference: original .next/static vs standalone .next/static
    'echo "=== ORIGINAL STATIC file count ==="',
    'find /www/wwwroot/way2vidyalaya.in/frontend/.next/static -name "*.js" | wc -l',
    'echo "=== STANDALONE STATIC file count ==="',
    'find /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/.next/static -name "*.js" 2>/dev/null | wc -l',
    // Check if standalone server.js is using the right port
    'echo "=== PM2 CWD ==="',
    'pm2 jlist | python3 -c "import sys,json; apps=json.load(sys.stdin); fe=[a for a in apps if a[\'name\']==\'w2v-frontend\'][0]; print(\'cwd:\', fe[\'pm2_env\'][\'pm_cwd\']); print(\'script:\', fe[\'pm2_env\'][\'pm_exec_path\'])"',
    // Check standalone .env.production
    'echo "=== STANDALONE .env.production ==="',
    'cat /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/.env.production 2>&1'
  ].join(' && ');

  conn.exec(cmds, (err, stream) => {
    if (err) throw err;
    let out = '';
    stream.on('close', () => {
      fs.writeFileSync('comprehensive_check.txt', out);
      console.log(out);
      conn.end();
    }).on('data', d => out += d).stderr.on('data', d => out += d);
  });
}).connect(config);
