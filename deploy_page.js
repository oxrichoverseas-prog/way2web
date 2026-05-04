const { Client } = require('ssh2');
const SftpClient = require('ssh2-sftp-client');
const path = require('path');
const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'E?b20WZik+AL/1EOxsEx' };

function run(conn, cmd) {
  return new Promise((resolve, reject) => {
    console.log(`> ${cmd}`);
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let out = '';
      stream.on('data', d => { out += d; process.stdout.write(d); });
      stream.stderr.on('data', d => { out += d; process.stderr.write(d); });
      stream.on('close', () => resolve(out.trim()));
    });
  });
}

async function deploy() {
  const sftp = new SftpClient();
  const localFile = path.join(__dirname, 'frontend', 'src', 'app', 'page.tsx');
  const remotePath = '/www/wwwroot/way2vidyalaya.in/frontend/src/app/page.tsx';

  // 1. Upload updated page.tsx
  console.log('📤 Uploading page.tsx...');
  await sftp.connect(VPS);
  await sftp.put(localFile, remotePath);
  await sftp.end();
  console.log('✅ File uploaded!\n');

  // 2. Rebuild frontend on VPS
  const conn = new Client();
  conn.on('ready', async () => {
    console.log('🔨 Building frontend on VPS...\n');
    await run(conn, 'cd /www/wwwroot/way2vidyalaya.in/frontend && npm run build 2>&1 | tail -20');
    
    console.log('\n🔄 Restarting frontend...');
    await run(conn, 'pm2 restart w2v-frontend');
    
    console.log('\n✅ Waiting 5s for startup...');
    await new Promise(r => setTimeout(r, 5000));
    
    await run(conn, 'pm2 list');
    console.log('\n🎉 Deployed! Featured Universities is now below marquee on production.');
    conn.end();
  }).on('error', err => {
    console.error('❌ SSH Error:', err.message);
  }).connect(VPS);
}

deploy().catch(err => console.error('❌ Error:', err.message));
