const fs = require('fs');
const Client = require('ssh2-sftp-client');
const { Client: SSHClient } = require('ssh2');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

async function deploy() {
  const sftp = new Client();
  try {
    console.log('🔗 Connecting to SFTP...');
    await sftp.connect(config);
    
    console.log('📤 Uploading page.tsx...');
    await sftp.put('./frontend/src/app/page.tsx', '/www/wwwroot/way2vidyalaya.in/frontend/src/app/page.tsx');
    console.log('✅ Upload complete!');
    await sftp.end();

    console.log('🛠️ Executing build on live server...');
    const conn = new SSHClient();
    conn.on('ready', () => {
      const cmd = `
        cd /www/wwwroot/way2vidyalaya.in/frontend &&
        npm install &&
        npm run build &&
        pm2 restart w2v-frontend
      `;
      conn.exec(cmd, (err, stream) => {
        if (err) throw err;
        stream.on('close', (code) => {
          console.log('\n✅ Remote build finished with code ' + code);
          conn.end();
        }).on('data', (data) => {
          process.stdout.write(data);
        }).stderr.on('data', (data) => {
          process.stderr.write(data);
        });
      });
    }).connect(config);
  } catch (err) {
    console.error('❌ Error:', err);
  }
}

deploy();
