const { Client } = require('ssh2');
const fs = require('fs');
const path = require('path');

const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'REzcDHbz#U$_8q3',
  readyTimeout: 60000
};

const conn = new Client();
const frontendZip = 'frontend_standalone_deploy.zip';
const backendZip = 'backend_deploy.zip';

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

function uploadFile(local, remote) {
  return new Promise((resolve, reject) => {
    conn.sftp((err, sftp) => {
      if (err) return reject(err);
      console.log(`Uploading ${local} to ${remote}...`);
      sftp.fastPut(local, remote, {
        step: (transferred, chunk, total) => {
          const percent = Math.round((transferred / total) * 100);
          process.stdout.write(`\rProgress: ${percent}% (${transferred}/${total} bytes)`);
        }
      }, (err) => {
        if (err) return reject(err);
        console.log(`\rUpload complete: ${local}`);
        sftp.end();
        resolve();
      });
    });
  });
}

conn.on('ready', async () => {
  console.log('Connected to SSH.');
  try {
    // 1. Create directories
    console.log('Creating directories...');
    await runCommand(`mkdir -p ${remotePath}/frontend ${remotePath}/backend`);

    // 2. Upload ZIPs
    await uploadFile(frontendZip, `${remotePath}/${frontendZip}`);
    await uploadFile(backendZip, `${remotePath}/${backendZip}`);
    await uploadFile('ecosystem.config.js', `${remotePath}/ecosystem.config.js`);

    // 3. Extract ZIPs
    console.log('Extracting ZIPs...');
    await runCommand(`unzip -o ${remotePath}/${frontendZip} -d ${remotePath}/frontend`);
    await runCommand(`unzip -o ${remotePath}/${backendZip} -d ${remotePath}/backend`);

    // 4. Cleanup ZIPs
    console.log('Cleaning up ZIPs...');
    await runCommand(`rm ${remotePath}/${frontendZip} ${remotePath}/${backendZip}`);

    // 5. Install Backend dependencies
    console.log('Installing backend dependencies (this may take a while)...');
    // Using --production to skip devDependencies
    const installResult = await runCommand(`cd ${remotePath}/backend && npm install --production`);
    console.log('NPM Install Result:', installResult);

    // 6. Run Database Migrations/Seeding
    console.log('Running database seeding...');
    const seedResult = await runCommand(`cd ${remotePath}/backend && NODE_ENV=production node src/config/seed.js`);
    console.log('Seed Result:', seedResult);

    // 7. Try to install PM2 locally if not exists
    console.log('Checking for local PM2...');
    try {
      await runCommand('npm list -g pm2').catch(() => {
         console.log('PM2 not found globally, checking local...');
      });
    } catch(e) {}

    // 8. Start applications
    console.log('Note: To start the applications, we usually use the Node.js selector in Hostinger panel.');
    console.log('Attempting to start backend in background...');
    await runCommand(`cd ${remotePath}/backend && nohup node src/server.js > backend.log 2>&1 &`);
    
    console.log('Attempting to start frontend in background...');
    await runCommand(`cd ${remotePath}/frontend && PORT=3000 HOSTNAME=127.0.0.1 nohup node server.js > frontend.log 2>&1 &`);

    console.log('Deployment steps completed successfully!');

  } catch (e) {
    console.error('Deployment Failed:', e);
  } finally {
    conn.end();
  }
}).on('error', (err) => {
  console.error('SSH Error:', err);
}).connect(config);
