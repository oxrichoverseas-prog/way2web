const Client = require('ssh2-sftp-client');
const { Client: SSHClient } = require('ssh2');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const REMOTE_BASE = '/www/wwwroot/way2vidyalaya.in/frontend';

const filesToUpload = [
  {
    local: './frontend/src/app/page.tsx',
    remote: `${REMOTE_BASE}/src/app/page.tsx`
  },
  {
    local: './frontend/src/components/layout/Footer.tsx',
    remote: `${REMOTE_BASE}/src/components/layout/Footer.tsx`
  }
];

async function deploy() {
  const sftp = new Client();
  try {
    console.log('🔗 Connecting to SFTP...');
    await sftp.connect(config);

    for (const file of filesToUpload) {
      console.log(`📤 Uploading ${file.local} → ${file.remote}`);
      await sftp.put(file.local, file.remote);
      console.log(`   ✅ Done`);
    }
    await sftp.end();

    console.log('\n🛠️  Building on remote server (this may take 1-2 minutes)...');
    const conn = new SSHClient();
    conn.on('ready', () => {
      const cmd = `cd ${REMOTE_BASE} && npm run build 2>&1 && pm2 restart w2v-frontend 2>&1`;
      conn.exec(cmd, (err, stream) => {
        if (err) throw err;
        let output = '';
        stream.on('data', d => { output += d; process.stdout.write(d); });
        stream.stderr.on('data', d => { output += d; process.stderr.write(d); });
        stream.on('close', (code) => {
          console.log('\n\n' + (code === 0 ? '🚀 Deploy SUCCESS! Site is live.' : `❌ Build failed with code ${code}`));
          if (code !== 0) {
            console.log('\n--- Full output ---');
            console.log(output);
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
