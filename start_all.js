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
    const env = `export HOME=/home/u615253054 && export PATH=$PATH:/opt/alt/alt-nodejs22/root/usr/bin`;
    
    console.log('Seeding Database...');
    const seed = await runCommand(`${env} && cd ${remotePath}/backend && NODE_ENV=production ${nodePath} src/config/seed.js`);
    console.log('Seed Output:', seed);

    console.log('Starting Backend in background...');
    await runCommand(`${env} && cd ${remotePath}/backend && nohup ${nodePath} src/server.js > backend.log 2>&1 &`);

    console.log('Starting Frontend in background...');
    await runCommand(`${env} && cd ${remotePath}/frontend && PORT=3000 HOSTNAME=127.0.0.1 nohup ${nodePath} server.js > frontend.log 2>&1 &`);

    console.log('Checking processes...');
    const ps = await runCommand('ps aux | grep node | grep -v grep');
    console.log('Processes:\n', ps);

    console.log('Testing connectivity to frontend port 3000...');
    const test = await runCommand('curl -I http://127.0.0.1:3000');
    console.log('Frontend Test:', test);

  } catch (e) {
    console.error(e);
  } finally {
    conn.end();
  }
}).on('error', console.error).connect(config);
