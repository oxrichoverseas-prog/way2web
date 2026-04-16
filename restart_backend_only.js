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

  // Helper
  function send(cmd) {
    return new Promise((resolve) => { stream.write(cmd + '\n'); setTimeout(resolve, 2000); });
  }

  await send('export NODE=/opt/alt/alt-nodejs22/root/usr/bin/node');
  await send('export PUB=/home/u615253054/domains/way2vidyalaya.in/public_html');

  // Kill ONLY backend
  await send('pkill -f "node src/server.js" 2>/dev/null; echo "Backend killed"');
  await new Promise(r => setTimeout(r, 2000));

  // Start Backend
  await send('cd $PUB/api && PORT=5005 NODE_ENV=production nohup $NODE src/server.js > $PUB/api/backend_restart.log 2>&1 &');
  await send('disown');
  await new Promise(r => setTimeout(r, 4000));

  await send('curl -s http://localhost:5005/api/health 2>/dev/null || echo "Backend not up yet"');

  stream.write('exit\n');
  await new Promise(r => setTimeout(r, 1000));
  conn.end();
  console.log('Backend restart shell done');
  
})().catch(err => { console.error('Error:', err.message); conn.end(); });
