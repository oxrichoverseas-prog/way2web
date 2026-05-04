const SftpClient = require('ssh2-sftp-client');
const { Client } = require('ssh2');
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
  await sftp.connect(VPS);

  // Upload tsconfig and next.config
  const base = path.join(__dirname, 'frontend');
  const remote = '/www/wwwroot/way2vidyalaya.in/frontend';
  
  for (const f of ['tsconfig.json', 'next.config.ts', 'package.json']) {
    const local = path.join(base, f);
    const { existsSync } = require('fs');
    if (existsSync(local)) {
      await sftp.put(local, `${remote}/${f}`);
      console.log(`✅ Uploaded ${f}`);
    }
  }
  await sftp.end();

  // Clear .next cache and rebuild
  const conn = new Client();
  conn.on('ready', async () => {
    console.log('\n🧹 Clearing old build cache...');
    await run(conn, `rm -rf ${remote}/.next`);
    
    console.log('\n🔨 Rebuilding...\n');
    const result = await run(conn, `cd ${remote} && npm run build 2>&1 | tail -20`);

    if (result.includes('Build failed')) {
      console.log('\n❌ Build failed');
      // Show full error
      await run(conn, `cd ${remote} && npm run build 2>&1 | grep "Module not found" | head -10`);
    } else {
      console.log('\n✅ Build success!');
      await run(conn, 'pm2 restart w2v-frontend');
      console.log('\n🎉 Live at https://way2vidyalaya.in!');
    }
    conn.end();
  }).on('error', err => console.error('❌', err.message)).connect(VPS);
}

deploy().catch(err => console.error('❌', err.message));
