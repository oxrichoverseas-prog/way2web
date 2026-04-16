const { Client } = require('ssh2');
const fs = require('fs');

const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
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

function uploadFile(local, remote) {
  return new Promise((resolve, reject) => {
    conn.sftp((err, sftp) => {
      if (err) return reject(err);
      sftp.fastPut(local, remote, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  });
}

conn.on('ready', async () => {
  console.log('Connected.');
  try {
    const env = `export HOME=/home/u615253054 && export PATH=$PATH:/opt/alt/alt-nodejs22/root/usr/bin`;
    
    // 1. Upload Backend again
    console.log('Uploading Backend ZIP...');
    await uploadFile('backend.zip', `${remotePath}/backend.zip`);

    // 2. Extract
    console.log('Extracting Backend...');
    await runCommand(`cd ${remotePath} && unzip -o backend.zip -d backend_new`);
    await runCommand(`mv ${remotePath}/backend_new/backend/* ${remotePath}/api || mv ${remotePath}/backend_new/* ${remotePath}/api || true`);
    await runCommand(`rm -rf ${remotePath}/backend_new ${remotePath}/backend.zip`);

    // 3. Install Backend Deps
    console.log('Installing Backend Deps...');
    await runCommand(`${env} && cd ${remotePath}/api && ${npmPath} install --production`);

    // 4. Seeding
    console.log('Seeding Database...');
    await runCommand(`${env} && cd ${remotePath}/api && NODE_ENV=production ${nodePath} src/config/seed.js`);

    // 5. Start apps
    console.log('Stopping old processes...');
    await runCommand('pkill -u u615253054 node || true');

    console.log('Starting Backend...');
    await runCommand(`${env} && cd ${remotePath}/api && nohup ${nodePath} src/server.js > backend.log 2>&1 &`);

    console.log('Starting Frontend...');
    await runCommand(`${env} && cd ${remotePath}/public_html && PORT=3000 HOSTNAME=127.0.0.1 nohup ${nodePath} server.js > frontend.log 2>&1 &`);

    console.log('Final Verif...');
    const ps = await runCommand('ps aux | grep node | grep -v grep');
    console.log('Processes:\n', ps);

  } catch (e) {
    console.error(e);
  } finally {
    conn.end();
  }
}).on('error', console.error).connect(config);
