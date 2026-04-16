const { Client } = require('ssh2');

const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'REzcDHbz#U$_8q3',
  readyTimeout: 60000
};

const conn = new Client();
const remotePath = '/home/u615253054/domains/way2vidyalaya.in';

// Use Node 22 for consistency with local
const nodePath = '/opt/alt/alt-nodejs22/root/usr/bin/node';
const npmPath = '/opt/alt/alt-nodejs22/root/usr/bin/npm';

async function runCommand(cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let output = '';
      stream.on('close', (code) => {
          resolve(output.trim());
      });
      stream.on('data', (data) => { output += data; });
      stream.stderr.on('data', (data) => { output += data; });
    });
  });
}

conn.on('ready', async () => {
  console.log('Connected to SSH.');
  try {
    console.log('Checking Node version...');
    const version = await runCommand(`${nodePath} -v`);
    console.log('Node Version:', version);

    console.log('Installing backend dependencies...');
    const install = await runCommand(`cd ${remotePath}/backend && ${npmPath} install --production`);
    console.log('Install Result:', install);

    console.log('Running database seeding...');
    const seed = await runCommand(`cd ${remotePath}/backend && NODE_ENV=production ${nodePath} src/config/seed.js`);
    console.log('Seed Result:', seed);

    console.log('Starting Backend in background...');
    await runCommand(`cd ${remotePath}/backend && nohup ${nodePath} src/server.js > backend.log 2>&1 &`);

    console.log('Starting Frontend in background...');
    await runCommand(`cd ${remotePath}/frontend && PORT=3000 HOSTNAME=127.0.0.1 nohup ${nodePath} server.js > frontend.log 2>&1 &`);

    console.log('Checking processes...');
    const ps = await runCommand('ps aux | grep node | grep -v grep');
    console.log('Node Processes:\n', ps);

  } catch (e) {
    console.error('Repair Failed:', e);
  } finally {
    conn.end();
  }
}).on('error', (err) => {
  console.error('SSH Error:', err);
}).connect(config);
