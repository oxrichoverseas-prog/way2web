const { Client } = require('ssh2');

const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'REzcDHbz#U$_8q3'
};

const conn = new Client();
const remotePath = '/home/u615253054/domains/way2vidyalaya.in';
const nodePath = '/opt/alt/alt-nodejs22/root/usr/bin/node';
const npmPath = '/opt/alt/alt-nodejs22/root/usr/bin/npm';

async function runCommand(cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let output = '';
      stream.on('close', (code) => resolve(output.trim()));
      stream.on('data', (data) => { output += data; });
      stream.stderr.on('data', (data) => { output += data; });
    });
  });
}

conn.on('ready', async () => {
  console.log('Connected.');
  try {
    // 1. Fix Frontend Nesting
    console.log('Fixing frontend nesting...');
    await runCommand(`mv ${remotePath}/frontend/frontend/* ${remotePath}/frontend/ || true`);
    await runCommand(`mv ${remotePath}/frontend/frontend/.* ${remotePath}/frontend/ || true`);
    await runCommand(`rmdir ${remotePath}/frontend/frontend || true`);

    // 2. Fix Backend Nesting (It might be nested too)
    console.log('Fixing backend nesting...');
    // The backend zip was created with archive.directory('backend/', false)
    // So it should NOT be nested if extract destination was ../backend.
    // Let's check anyway.
    const backendLs = await runCommand(`ls ${remotePath}/backend`);
    if (backendLs === 'backend') {
        console.log('Backend is nested, fixing...');
        await runCommand(`mv ${remotePath}/backend/backend/* ${remotePath}/backend/ || true`);
        await runCommand(`mv ${remotePath}/backend/backend/.* ${remotePath}/backend/ || true`);
        await runCommand(`rmdir ${remotePath}/backend/backend || true`);
    }

    // 3. Install Dependencies
    console.log('Installing backend dependencies...');
    await runCommand(`cd ${remotePath}/backend && ${npmPath} install --production`);

    // 4. Seeding
    console.log('Seeding database...');
    const seed = await runCommand(`cd ${remotePath}/backend && NODE_ENV=production ${nodePath} src/config/seed.js`);
    console.log('Seed Output:', seed);

    // 5. Start apps
    console.log('Stopping existing node processes...');
    await runCommand('pkill -u u615253054 node || true');

    console.log('Starting Backend...');
    await runCommand(`cd ${remotePath}/backend && nohup ${nodePath} src/server.js > backend.log 2>&1 &`);

    console.log('Starting Frontend...');
    await runCommand(`cd ${remotePath}/frontend && PORT=3000 HOSTNAME=127.0.0.1 nohup ${nodePath} server.js > frontend.log 2>&1 &`);

    console.log('Checking processes...');
    const ps = await runCommand('ps aux | grep node | grep -v grep');
    console.log('Processes:\n', ps);

  } catch (e) {
    console.error(e);
  } finally {
    conn.end();
  }
}).on('error', console.error).connect(config);
