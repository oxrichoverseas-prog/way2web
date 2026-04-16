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

  const NODE = '/opt/alt/alt-nodejs22/root/usr/bin/node';
  const pub = '/home/u615253054/domains/way2vidyalaya.in/public_html';

  // Try different methods to start the backend
  console.log('=== METHOD 1: Direct nohup with full path ===');
  let result = await exec(`
    cd ${pub}/api && \
    PORT=5005 NODE_ENV=production nohup ${NODE} src/server.js > ${pub}/api/backend_restart.log 2>&1 &
    echo "Launched backend, PID=$!"
    sleep 3
    ps aux | grep node | grep -v grep || echo "No node processes"
    cat ${pub}/api/backend_restart.log 2>/dev/null | tail -5
  `);
  console.log(result);

  // If that doesn't work, try using a shell script
  if (result.includes('No node processes')) {
    console.log('\n=== METHOD 2: Using bash -c with setsid ===');
    result = await exec(`
      cd ${pub}/api && \
      setsid ${NODE} src/server.js > ${pub}/api/backend_restart2.log 2>&1 < /dev/null &
      echo "Launched with setsid, PID=$!"
      sleep 3
      ps aux | grep node | grep -v grep || echo "Still no processes"
      cat ${pub}/api/backend_restart2.log 2>/dev/null | tail -5
    `);
    console.log(result);
  }

  // Try method 3: Create a start script and run it
  if (result.includes('no processes') || result.includes('No node')) {
    console.log('\n=== METHOD 3: Using screen or tmux ===');
    result = await exec(`
      which screen 2>/dev/null || echo "no screen"
      which tmux 2>/dev/null || echo "no tmux"
      which at 2>/dev/null || echo "no at"
      which systemctl 2>/dev/null || echo "no systemctl"
      which cronttab 2>/dev/null || echo "no crontab"
    `);
    console.log(result);
  }

  // Check what the previous start_live.sh script output
  console.log('\n=== CHECK IF BASH SCRIPTS WORK ===');
  result = await exec(`
    chmod +x ${pub}/start_live.sh
    bash ${pub}/start_live.sh 2>&1
    sleep 4
    ps aux | grep node | grep -v grep || echo "No processes after start_live.sh"
    cat ${pub}/api/backend_final.log 2>/dev/null | tail -10
    echo "---"
    cat ${pub}/frontend_final.log 2>/dev/null | tail -10
  `);
  console.log(result);

  // Check PHP-based approach - maybe the index.php is the real proxy
  console.log('\n=== CHECK PHP SOLUTION ===');
  // Check if the index.php can proxy to backend directly
  // and if the API endpoint works through the PHP proxy
  result = await exec(`
    curl -s http://localhost:5005/api/health 2>/dev/null || echo "Backend on 5005: not responding"
    curl -s http://localhost:5000/api/health 2>/dev/null || echo "Backend on 5000: not responding"
    curl -s http://localhost:3000/ 2>/dev/null | head -c 100 || echo "Frontend on 3000: not responding"
    curl -s http://localhost:3001/ 2>/dev/null | head -c 100 || echo "Frontend on 3001: not responding"
  `);
  console.log(result);

  conn.end();
})().catch(err => { console.error('Error:', err.message); conn.end(); });
