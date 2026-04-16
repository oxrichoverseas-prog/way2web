const { Client } = require('ssh2');
const fs = require('fs');

const conn = new Client();
const localFile = 'e:\\Pavan projects gravity\\all projects\\htdocs\\mahesh\\way2vidyalaya\\deploy.tar.gz';
const remoteFile = '/root/deploy.tar.gz';

const commands = [
  'rm -rf /root/deploy_temp',
  'mkdir -p /root/deploy_temp',
  'tar -xzf /root/deploy.tar.gz -C /root/deploy_temp',
  'cp -r /root/deploy_temp/backend/* /www/wwwroot/way2vidyalaya.in/backend/',
  'cp -r /root/deploy_temp/frontend/* /www/wwwroot/way2vidyalaya.in/frontend/',
  'rm -rf /root/deploy_temp',
  'cd /www/wwwroot/way2vidyalaya.in/backend && npm install 2>&1',
  'cd /www/wwwroot/way2vidyalaya.in/frontend && npm install 2>&1',
  'cd /www/wwwroot/way2vidyalaya.in/frontend && npm run build 2>&1',
  'cp -r /www/wwwroot/way2vidyalaya.in/frontend/.next/static /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/.next/',
  'cp -r /www/wwwroot/way2vidyalaya.in/frontend/public /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/',
  'pm2 restart all 2>&1'
];

function runCommand(conn, cmd) {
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

function uploadFile(conn, local, remote) {
  return new Promise((resolve, reject) => {
    conn.sftp((err, sftp) => {
      if (err) return reject(err);
      console.log('Uploading file...');
      sftp.fastPut(local, remote, {
        step: function(total_transferred, chunk, total) {
           process.stdout.write(`\rTransferred ${total_transferred} bytes`);
        }
      }, (err) => {
        if (err) return reject(err);
        console.log('\nUpload complete.');
        sftp.end();
        resolve();
      });
    });
  });
}

conn.on('ready', async () => {
  console.log('Connected to SSH.');
  let results = '';
  try {
    await uploadFile(conn, localFile, remoteFile);
    
    for (const cmd of commands) {
      console.log(`Executing: ${cmd}`);
      results += `\n>>> ${cmd}\n`;
      const result = await runCommand(conn, cmd);
      results += result + '\n';
    }
  } catch (e) {
    results += 'ERROR: ' + e.message + '\n';
    console.error('Failure:', e);
  }
  
  fs.writeFileSync('deploy_full_output.txt', results);
  console.log('Done!');
  conn.end();
});

conn.connect({
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF',
  readyTimeout: 60000,
  keepaliveInterval: 10000
});
