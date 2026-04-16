const { Client } = require('ssh2');
const conn = new Client();

(async () => {
  await new Promise((resolve, reject) => {
    conn.on('ready', resolve).on('error', reject)
      .connect({ host: '193.168.193.175', port: 65002, username: 'u615253054', password: 'Softurecs@123' });
  });

  const stream = await new Promise((resolve, reject) => {
    conn.shell((err, stream) => {
      if (err) reject(err); else resolve(stream);
    });
  });

  let output = '';
  stream.on('data', (data) => {
    const text = data.toString();
    output += text;
    process.stdout.write(text);
  });

  function send(cmd) {
    return new Promise((resolve) => {
      output = '';
      stream.write(cmd + '\n');
      setTimeout(() => resolve(output), 2500);
    });
  }

  await send('export NODE=/opt/alt/alt-nodejs22/root/usr/bin/node');
  await send('export PUB=/home/u615253054/domains/way2vidyalaya.in/public_html');

  // Check what processes are running
  console.log('\n--- Checking current processes ---');
  await send('ps aux | grep node | grep -v grep || echo "No node processes running"');

  // Check logs from previous run to see why it died
  console.log('\n--- Checking previous run logs ---');
  await send('cat $PUB/api/backend_restart.log 2>/dev/null | tail -15');
  await send('cat $PUB/frontend_restart.log 2>/dev/null | tail -15');

  // Restart Backend
  console.log('\n--- Restarting Backend ---');
  await send('cd $PUB/api && PORT=5005 NODE_ENV=production nohup $NODE src/server.js > $PUB/api/backend_restart.log 2>&1 &');
  await send('disown');
  await new Promise(r => setTimeout(r, 4000));
  
  // Restart Frontend (just in case)
  console.log('\n--- Restarting Frontend ---');
  await send('cd $PUB && PORT=3001 HOSTNAME=127.0.0.1 NODE_ENV=production nohup $NODE server.js > $PUB/frontend_restart.log 2>&1 &');
  await send('disown');
  await new Promise(r => setTimeout(r, 4000));

  // Check if they stayed up
  console.log('\n--- Verifying processes ---');
  await send('ps aux | grep node | grep -v grep');
  await send('curl -s http://localhost:5005/api/health 2>/dev/null');

  stream.write('exit\n');
  await new Promise(r => setTimeout(r, 1000));
  conn.end();
  
})().catch(err => { console.error('Error:', err.message); conn.end(); });
