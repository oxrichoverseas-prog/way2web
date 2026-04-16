const { Client } = require('ssh2');

const conn = new Client();
const HOST = '193.168.193.175';
const PORT = 65002;
const USERNAME = 'u615253054';
const PASSWORD = 'Softurecs@123';

function exec(cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let out = '';
      stream.on('data', d => out += d.toString());
      stream.stderr.on('data', d => out += d.toString());
      stream.on('close', () => resolve(out));
    });
  });
}

(async () => {
  await new Promise((resolve, reject) => {
    conn.on('ready', resolve).on('error', reject)
      .connect({ host: HOST, port: PORT, username: USERNAME, password: PASSWORD });
  });
  console.log('=== CONNECTED ===');

  // 1. Check PM2 status
  console.log('\n=== PM2 LIST ===');
  console.log(await exec('pm2 list'));

  // 2. Check PM2 logs
  console.log('\n=== PM2 LOGS (last 40 lines) ===');
  console.log(await exec('pm2 logs --lines 40 --nostream 2>&1'));

  // 3. Check backend directory
  console.log('\n=== BACKEND DIRECTORY ===');
  console.log(await exec('ls -la ~/domains/way2vidyalaya.in/backend/ 2>/dev/null || echo "Not found at domains"; ls -la ~/way2vidyalaya/backend/ 2>/dev/null || echo "Not found at home"; find ~ -maxdepth 4 -name "server.js" -path "*/backend/*" 2>/dev/null | head -5'));

  // 4. Check .env file
  console.log('\n=== BACKEND .ENV ===');
  console.log(await exec('cat ~/domains/way2vidyalaya.in/backend/.env 2>/dev/null || echo "Not found"'));

  // 5. Check what's listening on ports
  console.log('\n=== LISTENING PORTS ===');
  console.log(await exec('ss -tlnp 2>/dev/null | grep -E "3001|5000|3000|8080" || netstat -tlnp 2>/dev/null | grep -E "3001|5000|3000|8080" || echo "No port info"'));

  // 6. Check nginx config for way2vidyalaya
  console.log('\n=== NGINX CONFIG ===');
  console.log(await exec('cat /etc/nginx/conf.d/way2vidyalaya.in.conf 2>/dev/null || cat /etc/nginx/sites-enabled/way2vidyalaya* 2>/dev/null || grep -r "way2vidyalaya" /etc/nginx/ 2>/dev/null | head -10 || echo "No nginx config found"'));

  // 7. Test API locally on server
  console.log('\n=== LOCAL API TEST ===');
  console.log(await exec('curl -s http://localhost:5000/api/health 2>/dev/null || echo "Port 5000 not responding"; curl -s http://localhost:3001/api/health 2>/dev/null || echo "Port 3001 not responding"'));

  // 8. Test universities endpoint locally
  console.log('\n=== LOCAL UNIVERSITIES TEST ===');
  console.log(await exec('curl -s "http://localhost:5000/api/universities?limit=2" 2>/dev/null | head -c 500 || echo "Port 5000 not responding"; curl -s "http://localhost:3001/api/universities?limit=2" 2>/dev/null | head -c 500 || echo "Port 3001 not responding"'));

  // 9. Check uploads directory
  console.log('\n=== UPLOADS DIRECTORY ===');
  console.log(await exec('ls ~/domains/way2vidyalaya.in/backend/uploads/university-logos/ 2>/dev/null | head -10 || echo "No logos dir"'));

  conn.end();
})().catch(err => { console.error('Error:', err.message); conn.end(); });
