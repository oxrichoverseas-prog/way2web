const fs = require('fs');
const archiver = require('archiver');
const { Client } = require('ssh2');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const zipPath = 'E:/temp_deploy.zip';

async function zipAll() {
  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(zipPath);
    const archive = archiver('zip', { zlib: { level: 9 } });
    output.on('close', () => resolve());
    archive.on('error', err => reject(err));
    archive.pipe(output);

    // FrontEnd
    archive.directory('frontend/src/', 'frontend/src');
    archive.directory('frontend/public/', 'frontend/public');
    archive.file('frontend/package.json', { name: 'frontend/package.json' });
    archive.file('frontend/package-lock.json', { name: 'frontend/package-lock.json' });
    archive.file('frontend/next.config.ts', { name: 'frontend/next.config.ts' });
    archive.file('frontend/tsconfig.json', { name: 'frontend/tsconfig.json' });
    archive.file('frontend/tailwind.config.ts', { name: 'frontend/tailwind.config.ts' });
    archive.file('frontend/postcss.config.mjs', { name: 'frontend/postcss.config.mjs' });

    // BackEnd
    archive.directory('backend/src/', 'backend/src');
    archive.file('backend/package.json', { name: 'backend/package.json' });
    archive.file('backend/package-lock.json', { name: 'backend/package-lock.json' });
    archive.file('backend/.env.production', { name: 'backend/.env' });
    
    // root ecosystem
    archive.file('ecosystem.config.js', { name: 'ecosystem.config.js' });

    archive.finalize();
  });
}

function runRemote() {
  const conn = new Client();
  conn.on('ready', () => {
    console.log('Connected! Uploading zip...');
    conn.sftp((err, sftp) => {
      if (err) throw err;
      sftp.fastPut(zipPath, '/www/wwwroot/way2vidyalaya.in/deploy.zip', (err) => {
        if (err) throw err;
        console.log('Upload complete. Setting up server...');
        const cmd = `
          cd /www/wwwroot/way2vidyalaya.in &&
          unzip -o deploy.zip &&
          rm deploy.zip &&
          cd backend && npm install && pm2 delete w2v-backend || true && cd .. &&
          cd frontend && npm install && rm -rf .next && npm run build && 
          mkdir -p .next/standalone/public .next/standalone/.next/static &&
          cp -r public/* .next/standalone/public/ || true &&
          cp -r .next/static/* .next/standalone/.next/static/ || true &&
          pm2 delete w2v-frontend || true && cd .. &&
          pm2 start ecosystem.config.js &&
          pm2 save
        `;
        conn.exec(cmd, (err, stream) => {
          if (err) throw err;
          stream.on('close', () => {
            console.log('Deployment completely finished!');
            conn.end();
          }).on('data', d => process.stdout.write(d))
            .stderr.on('data', d => process.stderr.write(d));
        });
      });
    });
  }).connect(config);
}

zipAll().then(runRemote).catch(console.error);
