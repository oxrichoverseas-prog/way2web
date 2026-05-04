const { Client } = require('ssh2');
const fs = require('fs');
const { execSync } = require('child_process');

async function deploy() {
  console.log('Zipping frontend (minimal)...');
  const zipCmd = 'powershell -Command "Compress-Archive -Path frontend/src, frontend/public, frontend/package.json, frontend/package-lock.json, frontend/next.config.ts, frontend/tsconfig.json, frontend/.env.production -DestinationPath frontend_final_final.zip -Force"';
  execSync(zipCmd);

  const conn = new Client();
  conn.on('ready', () => {
    conn.sftp((err, sftp) => {
      if (err) throw err;
      console.log('Uploading frontend_final_final.zip...');
      sftp.fastPut('frontend_final_final.zip', '/www/wwwroot/way2vidyalaya.in/frontend_final_final.zip', (err) => {
        if (err) throw err;
        console.log('TOTAL DESTRUCTION AND REBUILD...');
        const cmds = `
          # DELETE EVERYTHING
          rm -rf /www/wwwroot/way2vidyalaya.in/frontend/*
          cd /www/wwwroot/way2vidyalaya.in/frontend
          unzip -o ../frontend_final_final.zip -d .
          export PATH=/www/server/nodejs/v22.19.0/bin:$PATH
          # FRESH INSTALL
          npm install --force
          npm run build
          # RESTART PM2
          pm2 restart w2v-frontend --update-env
        `;
        conn.exec(cmds, (err, stream) => {
          if (err) throw err;
          stream.on('close', () => {
            console.log('SCORCHED EARTH COMPLETE!');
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
