const { Client } = require('ssh2');
const fs = require('fs');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const conn = new Client();
conn.on('ready', () => {
  console.log('Connected. Uploading .env.production...');
  conn.sftp((err, sftp) => {
    if (err) throw err;
    sftp.fastPut(
      'e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/frontend/.env.production',
      '/www/wwwroot/way2vidyalaya.in/frontend/.env.production',
      (err) => {
        if (err) throw err;
        console.log('.env.production uploaded! Rebuilding frontend...');
        const cmd = [
          'cd /www/wwwroot/way2vidyalaya.in/frontend',
          'rm -rf .next',
          'npm run build',
          'mkdir -p .next/standalone/public .next/standalone/.next/static',
          'cp -r public/* .next/standalone/public/ || true',
          'cp -r .next/static/* .next/standalone/.next/static/ || true',
          'cp .env.production .next/standalone/.env.production',
          'pm2 restart w2v-frontend'
        ].join(' && ');
        conn.exec(cmd, (err, stream) => {
          if (err) throw err;
          stream.on('close', (code) => {
            console.log('Frontend rebuilt and restarted! Exit code:', code);
            conn.end();
          }).on('data', d => process.stdout.write(d))
            .stderr.on('data', d => process.stderr.write(d));
        });
      }
    );
  });
}).connect(config);
