const { Client } = require('ssh2');
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const VPS = {
  host: '193.203.162.239',
  port: 22,
  username: 'root',
  password: '&BZaGNNV1Qukv)Gr.Tz2'
};

async function deploy() {
  console.log('🚀 Starting Full Deployment...');

  // --- FRONTEND ---
  console.log('\n--- FRONTEND ---');
  console.log('1. Building frontend locally...');
  execSync('npm run build', { cwd: path.resolve('frontend'), stdio: 'inherit' });

  console.log('2. Tar-ing frontend build...');
  try { execSync('del frontend_deploy.tar.gz 2>nul'); } catch {}
  execSync(
    'tar -czf frontend_deploy.tar.gz frontend/.next frontend/public frontend/package.json frontend/next.config.ts frontend/.env.production',
    { stdio: 'inherit' }
  );

  // --- BACKEND ---
  console.log('\n--- BACKEND ---');
  console.log('3. Tar-ing backend source...');
  try { execSync('del backend_deploy.tar.gz 2>nul'); } catch {}
  execSync(
    'tar -czf backend_deploy.tar.gz backend/src backend/package.json backend/package-lock.json backend/scripts backend/.env.production',
    { stdio: 'inherit' }
  );

  // --- UPLOAD ---
  console.log('\n--- UPLOAD ---');
  const conn = new Client();
  await new Promise((resolve, reject) => {
    conn.on('ready', () => {
      console.log('4. Uploading tar.gz files...');
      conn.sftp((err, sftp) => {
        if (err) return reject(err);
        
        const uploads = [
          { local: 'frontend_deploy.tar.gz', remote: '/www/wwwroot/way2vidyalaya.in/frontend_deploy.tar.gz' },
          { local: 'backend_deploy.tar.gz', remote: '/www/wwwroot/way2vidyalaya.in/backend_deploy.tar.gz' }
        ];

        let completed = 0;
        uploads.forEach(u => {
          console.log(`   Uploading ${u.local}...`);
          sftp.fastPut(path.resolve(u.local), u.remote, (err) => {
            if (err) return reject(err);
            completed++;
            console.log(`   ✅ ${u.local} uploaded.`);
            if (completed === uploads.length) resolve();
          });
        });
      });
    }).connect(VPS);
  });

  // --- EXTRACTION & RESTART ---
  console.log('\n--- EXTRACTION & RESTART ---');
  await new Promise((resolve, reject) => {
    const cmds = [
      'cd /www/wwwroot/way2vidyalaya.in',
      'export PATH=/www/server/nodejs/v22.19.0/bin:$PATH',
      
      // Extract Frontend & Backend
      'echo "Extracting frontend and backend..."',
      'tar -xzf frontend_deploy.tar.gz',
      'tar -xzf backend_deploy.tar.gz',
      'rm -f frontend_deploy.tar.gz backend_deploy.tar.gz',
      
      // Setup Standalone output
      'echo "Setting up Next.js standalone assets..."',
      'cp -r frontend/public frontend/.next/standalone/ || true',
      'mkdir -p frontend/.next/standalone/.next',
      'cp -r frontend/.next/static frontend/.next/standalone/.next/ || true',
      
      // Install dependencies if needed
      'echo "Checking dependencies..."',
      'cd frontend && npm install --production --no-save > /dev/null 2>&1',
      'cd ../backend && npm install --production --no-save > /dev/null 2>&1',
      
      // Restart Services
      'echo "Restarting PM2 processes..."',
      'pm2 restart w2v-frontend --update-env',
      'pm2 restart w2v-backend --update-env',
      'pm2 list',
      'echo "✨ DEPLOYMENT SUCCESSFUL ✨"'
    ].join(' && ');

    conn.exec(cmds, (err, stream) => {
      if (err) return reject(err);
      stream.on('close', (code) => {
        console.log('\nVPS exit code:', code);
        conn.end();
        resolve();
      }).on('data', (data) => {
        process.stdout.write(data);
      }).stderr.on('data', (data) => {
        process.stderr.write(data);
      });
    });
  });

  console.log('\n✅ All local changes have been uploaded and deployed to the live server.');
}

deploy().catch(err => {
  console.error('\n❌ Deployment failed:', err);
  process.exit(1);
});
