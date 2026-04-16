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
    const env = `export HOME=/home/u615253054 && export PATH=$PATH:/opt/alt/alt-nodejs22/root/usr/bin`;
    
    console.log('Re-attempting NPM Install with environment...');
    const res = await runCommand(`${env} && cd ${remotePath}/backend && ${npmPath} install --production`);
    console.log('NPM Output:', res);

    console.log('Checking if node_modules exists now...');
    const ls = await runCommand(`ls -d ${remotePath}/backend/node_modules`);
    console.log('Result:', ls);

  } catch (e) {
    console.error(e);
  } finally {
    conn.end();
  }
}).on('error', console.error).connect(config);
