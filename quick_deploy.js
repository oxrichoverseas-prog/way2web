const fs = require('fs');
const archiver = require('archiver');
const { Client } = require('ssh2');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const outputZipPath = 'e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/frontend_update.zip';

function zipFrontend() {
  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(outputZipPath);
    const archive = archiver('zip', { zlib: { level: 9 } });
    output.on('close', resolve);
    archive.on('error', reject);
    archive.pipe(output);

    // Here's the magic. We pack the standalone nested frontend folder entirely. NextJS generates dependencies and server.js inside it.
    archive.directory('e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/frontend/.next/standalone/frontend/', false);
    
    // We also need the public folder!
    archive.directory('e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/frontend/public/', 'public');
    // And static chunks
    archive.directory('e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/frontend/.next/static/', '.next/static');

    archive.finalize();
  });
}

async function main() {
  try {
    console.log('📦 Zipping frontend bundle...');
    await zipFrontend();
    console.log('✅ Zipped successfully. Size:', fs.statSync(outputZipPath).size / 1024 / 1024, 'MB');

    const conn = new Client();
    conn.on('ready', () => {
      conn.sftp((err, sftp) => {
        if (err) throw err;
        console.log('📤 Uploading to server...');
        sftp.fastPut(outputZipPath, '/www/wwwroot/way2vidyalaya.in/frontend_update.zip', (err) => {
          if (err) throw err;
          console.log('✅ Upload complete. Extracting & Restarting...');
          const stopCmd = `
            cd /www/wwwroot/way2vidyalaya.in &&
            rm -rf frontend/.next/standalone/* &&
            unzip -o frontend_update.zip -d frontend/.next/standalone/ &&
            pm2 restart w2v-frontend
          `;
          conn.exec(stopCmd, (err, stream) => {
            if (err) throw err;
            stream.on('close', () => {
              console.log('🚀 Update perfectly live!');
              conn.end();
            }).on('data', data => process.stdout.write(data))
              .stderr.on('data', data => process.stderr.write(data));
          });
        });
      });
    }).connect(config);
  } catch(e) { console.error('Error:', e); }
}

main();
