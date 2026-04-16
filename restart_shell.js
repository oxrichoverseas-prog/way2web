const { Client } = require('ssh2');
const conn = new Client();

(async () => {
  await new Promise((resolve, reject) => {
    conn.on('ready', resolve).on('error', reject)
      .connect({ host: '193.168.193.175', port: 65002, username: 'u615253054', password: 'Softurecs@123' });
  });
  console.log('Connected!');

  // Use shell (interactive) instead of exec
  const stream = await new Promise((resolve, reject) => {
    conn.shell((err, stream) => {
      if (err) reject(err);
      else resolve(stream);
    });
  });

  let output = '';
  stream.on('data', (data) => {
    const str = data.toString();
    output += str;
    process.stdout.write(str);
  });
  stream.stderr.on('data', (data) => {
    process.stderr.write(data.toString());
  });

  // Helper to send command and wait
  function send(cmd) {
    return new Promise((resolve) => {
      output = '';
      stream.write(cmd + '\n');
      setTimeout(() => resolve(output), 4000);
    });
  }

  // Set NODE path
  await send('export NODE=/opt/alt/alt-nodejs22/root/usr/bin/node');
  await send('export PUB=/home/u615253054/domains/way2vidyalaya.in/public_html');

  // Kill existing
  await send('pkill -f "node src/server.js" 2>/dev/null; pkill -f "node server.js" 2>/dev/null; echo "Killed existing"');
  await new Promise(r => setTimeout(r, 2000));

  // Start Backend
  console.log('\n--- Starting Backend ---');
  await send('cd $PUB/api && PORT=5005 NODE_ENV=production nohup $NODE src/server.js > $PUB/api/backend_restart.log 2>&1 &');
  await send('disown');
  await new Promise(r => setTimeout(r, 3000));

  // Start Frontend  
  console.log('\n--- Starting Frontend ---');
  await send('cd $PUB && PORT=3001 HOSTNAME=127.0.0.1 NODE_ENV=production nohup $NODE server.js > $PUB/frontend_restart.log 2>&1 &');
  await send('disown');
  await new Promise(r => setTimeout(r, 5000));

  // Check
  console.log('\n--- Checking processes ---');
  await send('ps aux | grep node | grep -v grep || echo "NO NODE PROCESSES"');
  await new Promise(r => setTimeout(r, 2000));

  // Test
  console.log('\n--- Testing API ---');
  await send('curl -s http://localhost:5005/api/health 2>/dev/null || echo "Backend not responding on 5005"');
  await new Promise(r => setTimeout(r, 3000));

  await send('curl -s "http://localhost:5005/api/universities?limit=1" 2>/dev/null | head -c 300 || echo "Universities endpoint failed"');
  await new Promise(r => setTimeout(r, 3000));

  // Check logs
  console.log('\n--- Backend log ---');
  await send('cat $PUB/api/backend_restart.log 2>/dev/null | tail -10');
  await new Promise(r => setTimeout(r, 2000));

  console.log('\n--- Frontend log ---');
  await send('cat $PUB/frontend_restart.log 2>/dev/null | tail -5');
  await new Promise(r => setTimeout(r, 2000));

  // Setup crontab-like approach using at or alternative
  console.log('\n--- Setting up watchdog ---');
  await send('chmod +x $PUB/watchdog.sh');
  // Try to use crontab
  await send('(echo "*/5 * * * * $PUB/watchdog.sh >> $PUB/watchdog.log 2>&1") | /usr/bin/crontab - 2>/dev/null || echo "crontab not available"');
  await new Promise(r => setTimeout(r, 2000));

  // Exit shell
  stream.write('exit\n');
  await new Promise(r => setTimeout(r, 2000));

  conn.end();
  console.log('\n\nDone!');
})().catch(err => { console.error('Error:', err.message); conn.end(); });
