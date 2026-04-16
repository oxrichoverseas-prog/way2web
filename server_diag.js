const { Client } = require('ssh2');
const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const conn = new Client();
conn.on('ready', () => {
  const cmd = `
    echo "--- server.js timestamp ---"
    ls -la /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/server.js
    echo ""
    echo "--- Check if page has slider code ---"
    grep -c "unsplash" /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/.next/server/app/page.js 2>/dev/null || echo "NOT FOUND in standalone page.js"
    grep -c "unsplash" /www/wwwroot/way2vidyalaya.in/frontend/.next/server/app/page.js 2>/dev/null || echo "NOT FOUND in .next/server page.js"
    echo ""
    echo "--- Check page source for slider ---"
    curl -s http://localhost:3000/ | grep -o "unsplash" | head -5 || echo "NO UNSPLASH FOUND IN HTML OUTPUT"
    echo ""
    echo "--- Nginx config ---"
    cat /www/server/panel/vhost/nginx/way2vidyalaya.in.conf
    echo ""
    echo "--- PM2 list ---"
    pm2 list
  `;
  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    let data = '';
    stream.on('data', d => data += d.toString());
    stream.stderr.on('data', d => data += d.toString());
    stream.on('close', () => {
      require('fs').writeFileSync('server_diag.txt', data, 'utf8');
      console.log(data);
      conn.end();
    });
  });
}).connect(config);
