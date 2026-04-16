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
    console.log('🔗 Connecting to Live Server...');
    await sftp.connect(config);
    
    console.log('📤 Uploading updated standalone Next.js server directly over production...');
    const localStandalone = 'e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/frontend/.next/standalone/';
    const remoteDest = '/www/wwwroot/way2vidyalaya.in/frontend/';
    
    // We upload the contents of the built standalone server right into the remote frontend folder
    await sftp.uploadDir(localStandalone, remoteDest);

    // Also upload the static chunks 
    const localStatic = 'e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/frontend/.next/static/';
    const remoteStatic = '/www/wwwroot/way2vidyalaya.in/frontend/.next/static/';
    console.log('📤 Uploading static chunks...');
    await sftp.uploadDir(localStatic, remoteStatic);

    console.log('✅ Upload complete.');
    await sftp.end();

    console.log('🔄 Restarting PM2 process...');
    const conn = new SSHClient();
    conn.on('ready', () => {
      conn.exec('pm2 restart frontend', (err, stream) => {
        if (err) throw err;
        stream.on('close', () => {
          console.log('🚀 UI Fixes are LIVE seamlessly!');
          conn.end();
        }).on('data', data => process.stdout.write(data))
          .stderr.on('data', data => process.stderr.write(data));
      });
    }).connect(config);

  } catch(e) { console.error('Error:', e); }
}

main();
