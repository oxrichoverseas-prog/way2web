const { Client } = require('ssh2');
const { execSync } = require('child_process');
const path = require('path');

const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'Softurecs@123' };

async function deploy() {
  console.log('1. Zipping frontend source...');
  try { execSync('del frontend_fix.zip 2>nul', { cwd: path.resolve('.') }); } catch {}
  execSync(
    'powershell -Command "Compress-Archive -Path frontend/src, frontend/public, frontend/package.json, frontend/package-lock.json, frontend/next.config.ts, frontend/postcss.config.mjs, frontend/tsconfig.json, frontend/.env.production -DestinationPath frontend_fix.zip -Force"',
    { cwd: path.resolve('.') }
  );
  console.log('   Done.');

  const conn = new Client();
  await new Promise((resolve, reject) => {
    conn.on('ready', () => {
      console.log('2. Uploading...');
      conn.sftp((err, sftp) => {
        if (err) return reject(err);
        sftp.fastPut(path.resolve('frontend_fix.zip'), '/www/wwwroot/way2vidyalaya.in/frontend_fix.zip', (err) => {
          if (err) return reject(err);
          console.log('   Done.');
          resolve();
        });
      });
    }).connect(VPS);
  });

  console.log('3. Extracting, building, restarting...');
  await new Promise((resolve, reject) => {
    const cmds = [
      'cd /www/wwwroot/way2vidyalaya.in',
      'unzip -o frontend_fix.zip -d frontend/ > /dev/null 2>&1',
      'rm -f frontend_fix.zip',
      'cd frontend',
      'export PATH=/www/server/nodejs/v22.19.0/bin:$PATH',
      'echo "--- globals.css first 3 lines ---"',
      'head -3 src/app/globals.css',
      'rm -rf .next node_modules/.cache',
      'echo "--- Building ---"',
      'npm run build 2>&1',
      'echo "--- CSS check ---"',
      'wc -c .next/static/css/*.css',
      'grep -c "display:none" .next/static/css/*.css || true',
      'grep -c "1024px" .next/static/css/*.css || true',
      'grep -c "lg\\\\:" .next/static/css/*.css || true',
      'echo "--- Restarting ---"',
      'pm2 restart w2v-frontend --update-env',
      'pm2 list',
      'echo "=== ALL DONE ==="'
    ].join(' && ');

    conn.exec(cmds, (err, stream) => {
      if (err) return reject(err);
      stream.on('close', (code) => {
        console.log('Exit code:', code);
        conn.end();
        resolve();
      }).on('data', (data) => {
        process.stdout.write(data);
      }).stderr.on('data', (data) => {
        process.stderr.write(data);
      });
    });
  });
}

deploy().catch(console.error);
