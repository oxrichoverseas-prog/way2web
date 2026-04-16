const fs = require('fs');
const Client = require('ssh2-sftp-client');
const { Client: SSHClient } = require('ssh2');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const localZipPath = 'E:/deploy_way2vidyalaya.zip';
const remoteZipPath = '/www/wwwroot/deploy_way2vidyalaya.zip';

async function deploy() {
  const sftp = new Client();
  try {
    console.log('🔗 Connecting to SFTP...');
    await sftp.connect(config);
    
    console.log('📤 Uploading deployment bundle...');
    await sftp.put(localZipPath, remoteZipPath);
    console.log('✅ Upload complete!');
    await sftp.end();

    console.log('🛠️ Executing deployment commands via SSH...');
    const conn = new SSHClient();
    conn.on('ready', () => {
      console.log('✅ SSH connected, unpacking and installing...');
      
      const cmd = `
        cd /www/wwwroot/ &&
        unzip -q -o deploy_way2vidyalaya.zip &&
        cd way2vidyalaya.in/backend &&
        npm install --production &&
        cd ../frontend &&
        npm install --production &&
        cd .. &&
        pm2 start ecosystem.config.js &&
        pm2 save &&
        rm /www/wwwroot/deploy_way2vidyalaya.zip
      `;
      
      conn.exec(cmd, (err, stream) => {
        if (err) throw err;
        stream.on('close', (code, signal) => {
          console.log('\n✅ Deployment finished with code ' + code);
          conn.end();
        }).on('data', (data) => {
          process.stdout.write(data);
        }).stderr.on('data', (data) => {
          process.stderr.write(data);
        });
      });
    }).connect(config);
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

deploy();
