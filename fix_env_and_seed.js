const Client = require('ssh2-sftp-client');
const { Client: SSHClient } = require('ssh2');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const envPath = 'e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/backend/.env.production';
const envFrontendPath = 'e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/frontend/.env.production';

async function main() {
  const sftp = new Client();
  try {
    await sftp.connect(config);
    console.log('📤 Uploading correct .env files explicitly...');
    await sftp.put(envPath, '/www/wwwroot/way2vidyalaya.in/backend/.env');
    await sftp.put(envFrontendPath, '/www/wwwroot/way2vidyalaya.in/frontend/.env');
    await sftp.end();

    const conn = new SSHClient();
    conn.on('ready', () => {
      console.log('🚀 Running database migrations and seeding...');
      const cmd = `
        cd /www/wwwroot/way2vidyalaya.in/backend &&
        export NODE_ENV=production &&
        node src/config/seed.js &&
        node seed_all.js &&
        pm2 restart all || pm2 start ecosystem.config.js
      `;
      conn.exec(cmd, (err, stream) => {
        if (err) throw err;
        stream.on('close', (code, signal) => {
          console.log('\n✅ Everything finished with code ' + code);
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
