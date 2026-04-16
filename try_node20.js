const { Client } = require('ssh2');

const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'REzcDHbz#U$_8q3'
};

const conn = new Client();
const remotePath = '/home/u615253054/domains/way2vidyalaya.in';
const nodePath = '/opt/alt/alt-nodejs20/root/usr/bin/node'; // Switching to 20
const npmPath = '/opt/alt/alt-nodejs20/root/usr/bin/npm';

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
    const env = `export HOME=/home/u615253054 && export PATH=$PATH:/opt/alt/alt-nodejs20/root/usr/bin`;
    
    console.log('Testing Node 20...');
    const ver = await runCommand(`${nodePath} -v`);
    console.log('Version:', ver);

    console.log('Attempting to Seed with Node 20...');
    const seed = await runCommand(`${env} && cd ${remotePath}/backend && NODE_ENV=production ${nodePath} src/config/seed.js`);
    console.log('Seed Output:', seed);

    if (!seed.includes('GLIBC')) {
       console.log('Success! Starting apps with Node 20...');
       await runCommand(`cd ${remotePath}/backend && nohup ${nodePath} src/server.js > backend.log 2>&1 &`);
       await runCommand(`cd ${remotePath}/frontend && PORT=3000 HOSTNAME=127.0.0.1 nohup ${nodePath} server.js > frontend.log 2>&1 &`);
    } else {
       console.log('Node 20 also fails with GLIBC. Trying Node 18 next...');
       // ... would try 18 but let's just see this output first
    }

  } catch (e) {
    console.error(e);
  } finally {
    conn.end();
  }
}).on('error', console.error).connect(config);
