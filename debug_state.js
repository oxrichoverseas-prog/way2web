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
  console.log('Connected! Checking current state...');
  
  const cmds = [
    // 1. Check what env files exist
    'echo "=== ENV FILES ===" && ls -la /www/wwwroot/way2vidyalaya.in/frontend/.env* 2>&1',
    // 2. Check content of .env.production
    'echo "=== .env.production ===" && cat /www/wwwroot/way2vidyalaya.in/frontend/.env.production 2>&1',
    // 3. Check if .env.local exists
    'echo "=== .env.local ===" && cat /www/wwwroot/way2vidyalaya.in/frontend/.env.local 2>&1',
    // 4. Check the built JS for the API URL 
    'echo "=== CHECKING BUILT JS ===" && grep -r "localhost:5000" /www/wwwroot/way2vidyalaya.in/frontend/.next/static/chunks/ --include="*.js" -l 2>/dev/null | wc -l',
    'echo "=== CORRECT URL COUNT ===" && grep -r "way2vidyalaya.in/api" /www/wwwroot/way2vidyalaya.in/frontend/.next/static/chunks/ --include="*.js" -l 2>/dev/null | wc -l',
    // 5. Check the standalone build too
    'echo "=== STANDALONE localhost ===" && grep -r "localhost:5000" /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/ --include="*.js" -l 2>/dev/null | wc -l',
    'echo "=== STANDALONE correct ===" && grep -r "way2vidyalaya.in/api" /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/ --include="*.js" -l 2>/dev/null | wc -l'
  ].join(' && ');

  conn.exec(cmds, (err, stream) => {
    if (err) throw err;
    let out = '';
    stream.on('close', () => {
      fs.writeFileSync('debug_state.txt', out);
      console.log(out);
      conn.end();
    }).on('data', d => out += d).stderr.on('data', d => out += d);
  });
}).connect(config);
