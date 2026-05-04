const { Client } = require('ssh2');
const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'E?b20WZik+AL/1EOxsEx' };
function run(conn, cmd) {
  return new Promise((resolve, reject) => {
    console.log(`> ${cmd}`);
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let out = '';
      stream.on('data', d => { out += d; process.stdout.write(d); });
      stream.stderr.on('data', d => { out += d; process.stderr.write(d); });
      stream.on('close', () => resolve(out.trim()));
    });
  });
}
const conn = new Client();
conn.on('ready', async () => {
  // Check nginx proxy_cache settings
  console.log('--- Nginx config ---');
  await run(conn, "cat /www/server/nginx/conf/vhost/*.conf 2>/dev/null | grep -i 'proxy_cache\\|cache_path\\|expires\\|add_header.*Cache' | head -10");

  // Check the actual page content from localhost
  console.log('\n--- Direct page from localhost:3000 ---');
  await run(conn, "curl -s http://localhost:3000 2>/dev/null | grep -o 'Featured Universities\\|Find Your Perfect' | head -4");

  // Check the JS chunks for section order
  console.log('\n--- Built JS chunks ---');
  await run(conn, "grep -rl 'Featured Universities' /www/wwwroot/way2vidyalaya.in/frontend/.next/static/chunks/ 2>/dev/null | head -3");
  await run(conn, "grep -rl 'Featured Universities' /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/.next/static/chunks/ 2>/dev/null | head -3");

  // Purge nginx cache
  console.log('\n--- Purging nginx cache ---');
  await run(conn, "rm -rf /www/server/nginx/proxy_cache_dir/* 2>/dev/null; rm -rf /tmp/nginx_cache/* 2>/dev/null");
  await run(conn, "nginx -s reload");

  // pm2 save
  await run(conn, "pm2 save");

  conn.end();
}).on('error', err => console.error(err.message)).connect(VPS);
