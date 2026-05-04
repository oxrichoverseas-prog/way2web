const { Client } = require('ssh2');
const { execSync } = require('child_process');
const path = require('path');

const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'Softurecs@123' };
const REMOTE_DIR = '/www/wwwroot/way2vidyalaya.in/frontend';

async function deploy() {
  // Step 1: Zip the frontend source (include postcss.config.mjs)
  console.log('1/5 Zipping frontend source...');
  try {
    execSync('del frontend_fix.zip 2>nul', { cwd: path.resolve('.') });
  } catch {}
  execSync(
    'powershell -Command "Compress-Archive -Path frontend/src, frontend/public, frontend/package.json, frontend/package-lock.json, frontend/next.config.ts, frontend/postcss.config.mjs, frontend/tsconfig.json, frontend/.env.production -DestinationPath frontend_fix.zip -Force"',
    { cwd: path.resolve('.') }
  );
  console.log('   Done.');

  // Step 2: Upload
  const conn = new Client();
  await new Promise((resolve, reject) => {
    conn.on('ready', () => {
      console.log('2/5 Uploading to VPS...');
      conn.sftp((err, sftp) => {
        if (err) return reject(err);
        sftp.fastPut(
          path.resolve('frontend_fix.zip'),
          '/www/wwwroot/way2vidyalaya.in/frontend_fix.zip',
          (err) => {
            if (err) return reject(err);
            console.log('   Done.');
            resolve();
          }
        );
      });
    }).connect(VPS);
  });

  // Step 3: Extract, install ALL deps (including devDependencies), build, restart
  console.log('3/5 Extracting, installing deps, building...');
  await new Promise((resolve, reject) => {
    const cmds = `
set -e
cd ${REMOTE_DIR}

# Clean old build artifacts
rm -rf .next
rm -rf node_modules/.cache

# Extract new source
cd /www/wwwroot/way2vidyalaya.in
unzip -o frontend_fix.zip -d frontend/
rm -f frontend_fix.zip
cd ${REMOTE_DIR}

# Set PATH for node
export PATH=/www/server/nodejs/v22.19.0/bin:$PATH

# CRITICAL: Install ALL dependencies including devDependencies
# NODE_ENV must NOT be "production" during install, or devDeps are skipped
export NODE_ENV=development
npm install --include=dev

# Verify tailwind is installed
echo "=== Checking tailwindcss ==="
ls -la node_modules/tailwindcss/package.json 2>/dev/null && echo "tailwindcss: OK" || echo "tailwindcss: MISSING!"
ls -la node_modules/@tailwindcss/postcss/package.json 2>/dev/null && echo "@tailwindcss/postcss: OK" || echo "@tailwindcss/postcss: MISSING!"

# Now build in production mode
export NODE_ENV=production
npm run build

# Restart frontend
pm2 restart w2v-frontend --update-env
pm2 list
echo "=== DEPLOYMENT COMPLETE ==="
`;
    conn.exec(cmds, (err, stream) => {
      if (err) return reject(err);
      stream.on('close', (code) => {
        console.log(`   Build exited with code ${code}`);
        conn.end();
        resolve();
      }).on('data', (data) => {
        process.stdout.write(data);
      }).stderr.on('data', (data) => {
        process.stderr.write(data);
      });
    });
  });

  console.log('\nAll done!');
}

deploy().catch(console.error);
