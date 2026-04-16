const Client = require('ssh2-sftp-client');
const { Client: SSHClient } = require('ssh2');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const localPath = 'e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/frontend/src/';
const remotePath = '/www/wwwroot/way2vidyalaya.in/frontend/src/';

async function main() {
  const sftp = new Client();
  try {
    await sftp.connect(config);
    console.log('📤 Uploading fixed responsive files...');
    
    // Globals css
    await sftp.put(localPath + 'app/globals.css', remotePath + 'app/globals.css');
    // Navbar components
    await sftp.put(localPath + 'components/layout/Navbar.tsx', remotePath + 'components/layout/Navbar.tsx');
    // Pages
    await sftp.put(localPath + 'app/page.tsx', remotePath + 'app/page.tsx');
    
    await sftp.end();

    const conn = new SSHClient();
    conn.on('ready', () => {
      console.log('🚀 Rebuilding Next.js for production and restarting...');
      const cmd = `
        cd /www/wwwroot/way2vidyalaya.in/frontend &&
        npm run build &&
        pm2 restart all
      `;
      conn.exec(cmd, (err, stream) => {
        if (err) throw err;
        stream.on('close', (code) => {
          console.log('\n✅ Deployment finished with code ' + code);
          conn.end();
        }).on('data', (data) => {
          process.stdout.write(data);
        }).stderr.on('data', (data) => {
          process.stderr.write(data);
        });
      });
    }).connect(config);
  } catch(e) { console.error(e); }
}
main();
