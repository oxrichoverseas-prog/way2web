const { Client } = require('ssh2');
const fs = require('fs');
const { execSync } = require('child_process');

async function deploy() {
  console.log('Zipping frontend (minimal)...');
  // Use PowerShell to zip only src, public, and essential config files
  const zipCmd = 'powershell -Command "Compress-Archive -Path frontend/src, frontend/public, frontend/package.json, frontend/package-lock.json, frontend/next.config.ts, frontend/tsconfig.json, frontend/.env.production -DestinationPath frontend_minimal.zip -Force"';
  execSync(zipCmd);

  const conn = new Client();
  conn.on('ready', () => {
    conn.sftp((err, sftp) => {
      if (err) throw err;
      console.log('Uploading frontend_minimal.zip...');
      sftp.fastPut('frontend_minimal.zip', '/www/wwwroot/way2vidyalaya.in/frontend_minimal.zip', (err) => {
        if (err) throw err;
        console.log('UNZIPPING AND CLEAN BUILDING...');
        const cmds = `
          cd /www/wwwroot/way2vidyalaya.in/frontend
          # Move files into place
          unzip -o ../frontend_minimal.zip -d .
          rm -rf .next
          export PATH=/www/server/nodejs/v22.19.0/bin:$PATH
          export NEXT_PUBLIC_API_URL=/api
          # npm install just in case package.json changed
          npm install --force
          npm run build
          pm2 restart w2v-frontend --update-env
        `;
        conn.exec(cmds, (err, stream) => {
          if (err) throw err;
          stream.on('close', () => {
            console.log('DEPLOYMENT COMPLETE!');
            conn.end();
          }).on('data', (data) => {
            process.stdout.write(data);
          });
        });
      });
    });
  }).connect({
    host: '193.203.162.239',
    port: 22,
    username: 'root',
    password: 'Softurecs@123'
  });
}

deploy();
