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
  const cmds = [
    'echo "=== Correct URL (way2vidyalaya.in/api) ===" && grep -rl "way2vidyalaya.in/api" /www/wwwroot/way2vidyalaya.in/frontend/.next/ --include="*.js" 2>/dev/null | wc -l',
    'echo "=== Wrong URL (localhost:5000) ===" && grep -rl "localhost:5000" /www/wwwroot/way2vidyalaya.in/frontend/.next/ --include="*.js" 2>/dev/null | wc -l',
    'echo "=== PM2 status ===" && pm2 jlist | python3 -c "import sys,json; apps=json.load(sys.stdin); [print(a[\'name\'], a[\'pm2_env\'][\'status\'], \'restarts:\', a[\'pm2_env\'][\'restart_time\']) for a in apps]"'
  ].join(' && ');
  conn.exec(cmds, (err, stream) => {
    if (err) throw err;
    let out = '';
    stream.on('close', () => {
      fs.writeFileSync('verify_output.txt', out);
      console.log(out);
      conn.end();
    }).on('data', d => out += d).stderr.on('data', d => out += d);
  });
}).connect(config);
