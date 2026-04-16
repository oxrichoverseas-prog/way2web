const Client = require('ssh2-sftp-client');
const { Client: SSHClient } = require('ssh2');
const path = require('path');
const fs = require('fs');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const REMOTE_BASE = '/www/wwwroot/way2vidyalaya.in/frontend';
const LOCAL_BASE = './frontend';

function getAllFiles(dir, base = '') {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const relPath = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (['node_modules', '.next', '.git', 'public'].includes(entry.name)) continue;
      results.push(...getAllFiles(path.join(dir, entry.name), relPath));
    } else {
      results.push(relPath);
    }
  }
  return results;
}

async function deploy() {
  const sftp = new Client();
  try {
    console.log('🔗 Connecting to SFTP...');
    await sftp.connect(config);

    const srcDir = path.join(LOCAL_BASE, 'src');
    const allFiles = getAllFiles(srcDir);
    
    console.log(`📦 Found ${allFiles.length} source files to upload\n`);

    const rootFiles = ['tsconfig.json', 'next.config.ts', 'next.config.js', 'next.config.mjs', 'tailwind.config.ts', 'tailwind.config.js', 'postcss.config.js', 'postcss.config.mjs', 'package.json'];
    for (const f of rootFiles) {
      const localPath = path.join(LOCAL_BASE, f);
      if (fs.existsSync(localPath)) {
        console.log(`📤 Config: ${f}`);
        await sftp.put(localPath, `${REMOTE_BASE}/${f}`);
      }
    }

    const createdDirs = new Set();
    for (const file of allFiles) {
      const localPath = path.join(srcDir, file);
      const remotePath = `${REMOTE_BASE}/src/${file}`;
      const remoteDir = path.posix.dirname(remotePath);

      if (!createdDirs.has(remoteDir)) {
        try { await sftp.mkdir(remoteDir, true); } catch (e) {}
        createdDirs.add(remoteDir);
      }
      await sftp.put(localPath, remotePath);
      process.stdout.write('.');
    }
    console.log('\n\n✅ Source files uploaded!\n');

    // Also sync public folder
    const publicDir = path.join(LOCAL_BASE, 'public');
    if (fs.existsSync(publicDir)) {
      console.log('📤 Syncing public folder...');
      const publicFiles = getAllFiles(publicDir);
      for (const file of publicFiles) {
        const localPath = path.join(publicDir, file);
        const remotePath = `${REMOTE_BASE}/public/${file}`;
        const remoteDir = path.posix.dirname(remotePath);
        if (!createdDirs.has(remoteDir)) {
            try { await sftp.mkdir(remoteDir, true); } catch (e) {}
            createdDirs.add(remoteDir);
        }
        await sftp.put(localPath, remotePath);
      }
      console.log('✅ Public folder synced!');
    }

    await sftp.end();

    console.log('\n🛠️  Executing remote build (clean build + static asset sync)...\n');
    const conn = new SSHClient();
    conn.on('ready', () => {
      // COMMAND: Clean .next, build, then copy assets to standalone folder
      const cmd = `
        cd ${REMOTE_BASE} && 
        rm -rf .next && 
        npm run build && 
        cp -r public .next/standalone/ && 
        cp -r .next/static .next/standalone/.next/ &&
        pm2 restart w2v-frontend &&
        echo "BUILD_COMPLETE_SUCCESS"
      `;
      conn.exec(cmd, (err, stream) => {
        if (err) throw err;
        let output = '';
        stream.on('data', d => { output += d; process.stdout.write(d); });
        stream.stderr.on('data', d => { output += d; process.stderr.write(d); });
        stream.on('close', (code) => {
          if (output.includes("BUILD_COMPLETE_SUCCESS")) {
            console.log('\n\n🚀 DEPLOY SUCCESSFUL! Site is live.');
          } else {
            console.log('\n\n❌ DEPLOY FAILED (check build console above).');
          }
          conn.end();
        });
      });
    }).connect(config);
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

deploy();
