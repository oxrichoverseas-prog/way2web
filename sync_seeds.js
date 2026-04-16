const Client = require('ssh2-sftp-client');
const { Client: SSHClient } = require('ssh2');
const path = require('path');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const localUploadsFolder = 'e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/backend/uploads';
const localSeedScript = 'e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/backend/seed_all.js';
const localSeedData = 'e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/backend/complete_universities.json';

const remoteBackend = '/www/wwwroot/way2vidyalaya.in/backend';

async function main() {
  const sftp = new Client();
  try {
    console.log('🔗 Connecting SFTP...');
    await sftp.connect(config);
    
    console.log('📤 Uploading seed scripts...');
    await sftp.put(localSeedScript, `${remoteBackend}/seed_all.js`);
    await sftp.put(localSeedData, `${remoteBackend}/complete_universities.json`);
    
    console.log('📤 Uploading all logo images (uploads folder)...');
    await sftp.uploadDir(localUploadsFolder, `${remoteBackend}/uploads`);
    console.log('✅ Upload complete!');
    await sftp.end();

    console.log('🚀 Running database seeding jobs...');
    const conn = new SSHClient();
    conn.on('ready', () => {
      const cmd = `
        cd /www/wwwroot/way2vidyalaya.in/backend &&
        npm run db:seed &&
        node seed_all.js
      `;
      conn.exec(cmd, (err, stream) => {
        if (err) throw err;
        stream.on('close', (code, signal) => {
          console.log('\n✅ Seeding finished with code ' + code);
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

main();
