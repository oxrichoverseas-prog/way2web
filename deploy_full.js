const SftpClient = require('ssh2-sftp-client');
const { Client } = require('ssh2');
const path = require('path');
const fs = require('fs');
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
  const base = path.join(__dirname, 'frontend', 'src');
  const remoteBase = '/www/wwwroot/way2vidyalaya.in/frontend/src';

  // Files to upload - all modified/new source files
  const files = [
    'app/page.tsx',
    'lib/adminApi.ts',
  ];

  // Also find any other .ts/.tsx in lib/ that might be missing
  const libDir = path.join(base, 'lib');
  if (fs.existsSync(libDir)) {
    fs.readdirSync(libDir).forEach(f => {
      if (f.endsWith('.ts') || f.endsWith('.tsx')) {
        if (!files.includes(`lib/${f}`)) files.push(`lib/${f}`);
      }
    });
  }

  // Upload all admin components too
  const adminCompDir = path.join(base, 'app', 'admin', 'components');
  if (fs.existsSync(adminCompDir)) {
    fs.readdirSync(adminCompDir).forEach(f => {
      if (f.endsWith('.ts') || f.endsWith('.tsx')) {
        files.push(`app/admin/components/${f}`);
      }
    });
  }

  console.log('📤 Uploading files...');
  await sftp.connect(VPS);

  for (const file of files) {
    const local = path.join(base, file);
    const remote = `${remoteBase}/${file}`;
    if (fs.existsSync(local)) {
      // Ensure remote directory exists
      const remoteDir = path.posix.dirname(remote);
      try { await sftp.mkdir(remoteDir, true); } catch(e) {}
      await sftp.put(local, remote);
      console.log(`  ✅ ${file}`);
    }
  }
  await sftp.end();
  console.log('\n✅ All files uploaded!\n');

  // Build on VPS
  const conn = new Client();
  conn.on('ready', async () => {
    console.log('🔨 Building...\n');
    const result = await run(conn, 'cd /www/wwwroot/way2vidyalaya.in/frontend && npm run build 2>&1 | tail -30');
    
    if (result.includes('Build failed')) {
      console.log('\n❌ Build failed! Check errors above.');
    } else {
      console.log('\n✅ Build success!');
      await run(conn, 'pm2 restart w2v-frontend');
      console.log('\n🎉 Deployed successfully!');
    }
    conn.end();
  }).on('error', err => {
    console.error('❌ SSH Error:', err.message);
  }).connect(VPS);
}

deploy().catch(err => console.error('❌', err.message));
