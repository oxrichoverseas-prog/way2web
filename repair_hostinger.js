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

async function runCommand(cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let output = '';
      stream.on('close', () => resolve(output.trim()));
      stream.on('data', (data) => { output += data; });
      stream.stderr.on('data', (data) => { output += data; });
    });
  });
}

conn.on('ready', async () => {
  console.log('Connected to SSH.');
  try {
    // We use a wrapper to source NVM and then run commands
    const nvmSource = 'source ~/.nvm/nvm.sh && nvm use default > /dev/null 2>&1';
    
    console.log('Checking Node/NPM version with NVM...');
    const version = await runCommand(`${nvmSource} && node -v && npm -v`);
    console.log('Versions:', version);

    console.log('Installing backend dependencies...');
    const install = await runCommand(`${nvmSource} && cd ${remotePath}/backend && npm install --production`);
    console.log('Install Result:', install);

    console.log('Running database seeding...');
    const seed = await runCommand(`${nvmSource} && cd ${remotePath}/backend && NODE_ENV=production node src/config/seed.js`);
    console.log('Seed Result:', seed);

    console.log('Starting Backend in background...');
    await runCommand(`${nvmSource} && cd ${remotePath}/backend && nohup node src/server.js > backend.log 2>&1 &`);

    console.log('Starting Frontend in background...');
    await runCommand(`${nvmSource} && cd ${remotePath}/frontend && PORT=3000 HOSTNAME=127.0.0.1 nohup node server.js > frontend.log 2>&1 &`);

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
