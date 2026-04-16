const { Client } = require('ssh2');
const conn = new Client();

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
      .connect({ host: '193.168.193.175', port: 65002, username: 'u615253054', password: 'Softurecs@123' });
  });

  const pub = '/home/u615253054/domains/way2vidyalaya.in/public_html';
  
  // Read index.php
  console.log('=== INDEX.PHP ===');
  console.log(await exec(`cat ${pub}/index.php`));

  // Read front server.js 
  console.log('\n=== SERVER.JS (public_html) ===');
  console.log(await exec(`cat ${pub}/server.js`));

  // Now START the services
  console.log('\n=== STARTING SERVICES ===');
  const startCmd = `
    export NODE_PATH=/opt/alt/alt-nodejs22/root/usr/bin/node
    
    # Kill any existing node processes
    pkill -f "node src/server.js" 2>/dev/null || true
    pkill -f "node server.js" 2>/dev/null || true
    sleep 2
    
    # Start Backend (API) on port 5005
    cd ${pub}/api
    export PORT=5005
    export NODE_ENV=production
    nohup $NODE_PATH src/server.js > ${pub}/api/backend_final.log 2>&1 &
    disown
    echo "Backend PID: $!"
    
    # Start Frontend on port 3001
    cd ${pub}
    export PORT=3001
    export HOSTNAME=127.0.0.1
    export NODE_ENV=production
    nohup $NODE_PATH server.js > ${pub}/frontend_final.log 2>&1 &
    disown
    echo "Frontend PID: $!"
    
    sleep 3
    echo "=== PROCESSES ==="
    ps aux | grep node | grep -v grep || echo "No node processes yet"
  `;
  console.log(await exec(startCmd));

  // Set up crontab for watchdog
  console.log('\n=== SETTING UP CRONTAB ===');
  const cronCmd = `
    (crontab -l 2>/dev/null | grep -v watchdog; echo "*/5 * * * * ${pub}/watchdog.sh >> ${pub}/watchdog.log 2>&1") | crontab -
    crontab -l
  `;
  console.log(await exec(cronCmd));

  // Wait and verify
  await new Promise(r => setTimeout(r, 5000));
  
  console.log('\n=== VERIFY SERVICES ===');
  console.log(await exec('ps aux | grep node | grep -v grep || echo "No node processes"'));
  
  // Test API
  console.log('\n=== TEST BACKEND API ===');
  console.log(await exec('curl -s http://localhost:5005/api/health 2>/dev/null || echo "Backend not responding"'));

  // Test frontend
  console.log('\n=== TEST FRONTEND ===');
  console.log(await exec('curl -s http://localhost:3001/ 2>/dev/null | head -c 200 || echo "Frontend not responding"'));
  
  conn.end();
})().catch(err => { console.error('Error:', err.message); conn.end(); });
