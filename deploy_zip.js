const Client = require('ssh2-sftp-client');
const { Client: SSHClient } = require('ssh2');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

async function main() {
  const sftp = new Client();
  try {
    console.log('🔗 Connecting to Server...');
    await sftp.connect(config);
    
    console.log('📤 Uploading frontend_patch.zip...');
    const localPatch = 'e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/frontend_patch.zip';
    const remoteDest = '/www/wwwroot/way2vidyalaya.in/frontend_patch.zip';
    
    await sftp.fastPut(localPatch, remoteDest);
    console.log('✅ Upload complete.');
    await sftp.end();

    console.log('🔄 Extracting and Restarting PM2 process...');
    const conn = new SSHClient();
    conn.on('ready', () => {
      conn.exec(`
        cd /www/wwwroot/way2vidyalaya.in/frontend &&
        unzip -o ../frontend_patch.zip &&
        pm2 restart frontend
      `, (err, stream) => {
        if (err) throw err;
        stream.on('close', () => {
          console.log('🚀 Mobile responsiveness is LIVE!');
          conn.end();
        }).on('data', data => process.stdout.write(data))
          .stderr.on('data', data => process.stderr.write(data));
      });
    }).connect(config);

  } catch(e) { console.error('Error:', e); }
}

main();
