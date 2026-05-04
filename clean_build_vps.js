const { Client } = require('ssh2');
const fs = require('fs');
const { execSync } = require('child_process');

async function deploy() {
  console.log('Zipping frontend...');
  execSync('powershell -Command "Compress-Archive -Path frontend -DestinationPath frontend.zip -Update"');

  const conn = new Client();
  conn.on('ready', () => {
    conn.sftp((err, sftp) => {
      if (err) throw err;
      console.log('Uploading frontend.zip...');
      sftp.fastPut('frontend.zip', '/www/wwwroot/way2vidyalaya.in/frontend.zip', (err) => {
        if (err) throw err;
        console.log('UNZIPPING AND CLEAN BUILDING...');
        const cmds = `
          cd /www/wwwroot/way2vidyalaya.in
          unzip -o frontend.zip
          cd frontend
          rm -rf .next
          export PATH=/www/server/nodejs/v22.19.0/bin:$PATH
          export NEXT_PUBLIC_API_URL=/api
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
