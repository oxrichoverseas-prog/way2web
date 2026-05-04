const { Client } = require('ssh2');
const { execSync } = require('child_process');
const path = require('path');

const VPS = { host: '193.203.162.239', port: 22, username: 'root', password: 'Softurecs@123' };
const LOCAL_FE = path.resolve('frontend');

async function deploy() {
  // Step 1: Build locally where Tailwind works correctly
  console.log('1. Building locally (Tailwind works here)...');
  execSync('npm run build', { cwd: LOCAL_FE, stdio: 'inherit', env: { ...process.env, NODE_ENV: 'production' } });

  // Step 2: Verify local build has Tailwind utilities
  console.log('\n2. Checking local CSS...');
  const cssDir = path.join(LOCAL_FE, '.next', 'static', 'css');
  const fs = require('fs');
  const cssFiles = fs.readdirSync(cssDir).filter(f => f.endsWith('.css'));
  for (const f of cssFiles) {
    const content = fs.readFileSync(path.join(cssDir, f), 'utf8');
    const size = content.length;
    const hasHidden = content.includes('display:none');
    const hasLg = content.includes('1024px') || content.includes('63.75rem');
    console.log(`   ${f}: ${size} bytes, display:none=${hasHidden}, lg-breakpoint=${hasLg}`);
  }

  // Step 3: Zip the .next folder + package.json + next.config.ts + node_modules (only prod deps)
  console.log('\n3. Zipping .next + essential files...');
  try { execSync('del build_upload.zip 2>nul', { cwd: path.resolve('.') }); } catch {}
  execSync(
    'powershell -Command "Compress-Archive -Path frontend/.next, frontend/public, frontend/package.json, frontend/next.config.ts, frontend/.env.production -DestinationPath build_upload.zip -Force"',
    { cwd: path.resolve('.') }
  );
  console.log('   Done.');

  // Step 4: Upload
  const conn = new Client();
  await new Promise((resolve, reject) => {
    conn.on('ready', () => {
      console.log('\n4. Uploading pre-built bundle...');
      conn.sftp((err, sftp) => {
        if (err) return reject(err);
        sftp.fastPut(path.resolve('build_upload.zip'), '/www/wwwroot/way2vidyalaya.in/build_upload.zip', (err) => {
          if (err) return reject(err);
          console.log('   Done.');
          resolve();
        });
      });
    }).connect(VPS);
  });

  // Step 5: Extract on VPS and restart
  console.log('\n5. Extracting and restarting on VPS...');
  await new Promise((resolve, reject) => {
    const cmds = [
      'cd /www/wwwroot/way2vidyalaya.in',
      'export PATH=/www/server/nodejs/v22.19.0/bin:$PATH',
      // Backup current .next
      'rm -rf frontend/.next.bak',
      'mv frontend/.next frontend/.next.bak 2>/dev/null || true',
      // Extract new build
      'unzip -o build_upload.zip -d . > /dev/null 2>&1',
      'rm -f build_upload.zip',
      // Verify new CSS
      'echo "=== New CSS files ==="',
      'ls -la frontend/.next/static/css/',
      'echo ""',
      'echo "=== Checking for Tailwind utilities ==="',
      'grep -c "display:none" frontend/.next/static/css/*.css 2>/dev/null || echo "0"',
      'grep -c "1024px" frontend/.next/static/css/*.css 2>/dev/null || echo "0"',
      // Restart
      'pm2 restart w2v-frontend --update-env',
      'pm2 list',
      'echo "=== DEPLOYMENT COMPLETE ==="'
    ].join('; ');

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

  console.log('\n✅ All done! The locally-built bundle with working Tailwind is now live.');
}

deploy().catch(console.error);
