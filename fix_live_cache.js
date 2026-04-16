const { Client } = require('ssh2');
const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const conn = new Client();
conn.on('ready', () => {
  console.log('Connected. Running diagnostics...\n');
  const cmds = [
    'echo "=== PM2 STATUS ==="',
    'pm2 jlist 2>/dev/null | python3 -c "import sys,json; procs=json.load(sys.stdin); [print(f\\\"  {p[\\\"name\\\"]}: pid={p[\\\"pid\\\"]}, status={p[\\\"pm2_env\\\"][\\\"status\\\"]}, uptime_since={p[\\\"pm2_env\\\"][\\\"pm_uptime\\\"]}\\\") for p in procs]" 2>/dev/null || pm2 list',
    'echo ""',
    'echo "=== NGINX CACHE CHECK ==="',
    'grep -i "proxy_cache\\|proxy_no_cache\\|add_header.*Cache" /www/server/panel/vhost/nginx/way2vidyalaya.in.conf 2>/dev/null || echo "No cache directives found"',
    'echo ""',
    'echo "=== STANDALONE BUILD TIMESTAMP ==="',
    'ls -la /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/server.js 2>/dev/null',
    'echo ""',
    'echo "=== CLEARING NGINX CACHE & RESTARTING ==="',
    'rm -rf /tmp/nginx_cache/* 2>/dev/null; echo "Cleared /tmp/nginx_cache"',
    'nginx -s reload 2>/dev/null && echo "Nginx reloaded" || echo "Nginx reload skipped"',
    'pm2 delete w2v-frontend 2>/dev/null; echo "Deleted old PM2 process"',
    'cd /www/wwwroot/way2vidyalaya.in && pm2 start ecosystem.config.js --only w2v-frontend && echo "Started fresh PM2 process"',
    'pm2 save',
    'echo ""',
    'echo "=== VERIFICATION ==="',
    'sleep 3',
    'curl -s -o /dev/null -w "HTTP Status: %{http_code}, Size: %{size_download} bytes" http://localhost:3000/ && echo "" || echo "Frontend not responding"',
    'echo ""',
    'echo "=== DONE ==="',
  ];
  
  conn.exec(cmds.join(' && '), (err, stream) => {
    if (err) throw err;
    let output = '';
    stream.on('data', d => { output += d.toString(); process.stdout.write(d); });
    stream.stderr.on('data', d => { output += d.toString(); process.stderr.write(d); });
    stream.on('close', (code) => {
      console.log('\nExit code:', code);
      conn.end();
    });
  });
}).connect(config);
