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

function getAllFiles(dir, base) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const full = path.join(dir, file);
    const rel = path.relative(base, full).replace(/\\/g, '/');
    if (fs.statSync(full).isDirectory()) {
      results = results.concat(getAllFiles(full, base));
    } else {
      results.push(rel);
    }
  }
  return results;
}

async function deploy() {
  const sftp = new SftpClient();
  const localSrc = path.join(__dirname, 'frontend', 'src');
  const remoteSrc = '/www/wwwroot/way2vidyalaya.in/frontend/src';

  console.log('📤 Uploading entire src/ folder...');
  await sftp.connect(VPS);

  const files = getAllFiles(localSrc, localSrc);
  let count = 0;
  for (const file of files) {
    const local = path.join(localSrc, file);
    const remote = `${remoteSrc}/${file}`;
    const remoteDir = path.posix.dirname(remote);
    try { await sftp.mkdir(remoteDir, true); } catch(e) {}
    await sftp.put(local, remote);
    count++;
    if (count % 10 === 0) process.stdout.write(`  ${count}/${files.length} files...\r`);
  }
  await sftp.end();
  console.log(`\n✅ Uploaded ${count} files!\n`);

  const conn = new Client();
  conn.on('ready', async () => {
    console.log('🔨 Building frontend...\n');
    const result = await run(conn, 'cd /www/wwwroot/way2vidyalaya.in/frontend && npm run build 2>&1 | tail -15');

    if (result.includes('Build failed')) {
      console.log('\n❌ Build still failing.');
    } else {
      console.log('\n✅ Build success!');
      await run(conn, 'pm2 restart w2v-frontend');
      console.log('\n🎉 Live at https://way2vidyalaya.in!');
    }
    conn.end();
  }).on('error', err => console.error('❌', err.message)).connect(VPS);
}

deploy().catch(err => console.error('❌', err.message));
