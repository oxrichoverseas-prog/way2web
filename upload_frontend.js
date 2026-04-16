const { Client } = require('ssh2');

const conn = new Client();
const fileToUpload = 'frontend_v6_correct.zip';

const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'Softurecs@123'
};

const remotePath = `/home/u615253054/domains/way2vidyalaya.in/public_html`;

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
          process.stdout.write(`\\rProgress: ${percent}% (${transferred}/${total} bytes)`);
        }
      }, (err) => {
        if (err) return reject(err);
        console.log(`\\nUpload complete: ${local}`);
        sftp.end();
        resolve();
      });
    });
  });
}

async function deploy() {
  return new Promise((resolve, reject) => {
    conn.on('ready', async () => {
      console.log('Connected to SSH.');
      try {
        await uploadFile(fileToUpload, `${remotePath}/${fileToUpload}`);

        console.log('\\nCleaning old folders on server...');
        await runCommand(`rm -rf ${remotePath}/.next ${remotePath}/_next ${remotePath}/public`);

        console.log('\\nExtracting ZIP...');
        const unzipRes = await runCommand(`cd ${remotePath} && unzip -o ${fileToUpload}`);
        console.log(unzipRes);

        console.log('\\nRestarting apps...');
        const restartRes = await runCommand(`
          export PATH=$PATH:/opt/alt/alt-nodejs22/root/usr/bin
          # Start Backend on 5005
          cd ${remotePath}/api
          pkill -f "node src/server.js" || true
          sleep 1
          PORT=5005 NODE_ENV=production nohup /opt/alt/alt-nodejs22/root/usr/bin/node src/server.js > backend_final.log 2>&1 &
          
          # Start Frontend on 3000
          cd ${remotePath}
          pkill -f "node server.js" || true
          sleep 1
          PORT=3000 HOSTNAME=127.0.0.1 NODE_ENV=production nohup /opt/alt/alt-nodejs22/root/usr/bin/node server.js > frontend_final.log 2>&1 &
          
          sleep 5
          ps aux | grep node | grep -v grep
        `);
        console.log(restartRes);

        console.log('\\nCleaning up...');
        await runCommand(`rm ${remotePath}/${fileToUpload}`);
        
        console.log('All Done!');
      } catch (e) {
        console.error('Error:', e);
      }
      conn.end();
      resolve();
    }).on('error', (err) => {
      console.error('SSH Error:', err);
      reject(err);
    }).connect(config);
  });
}

deploy().catch(console.error);
