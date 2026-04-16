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
  console.log('Connected! Uploading updated page and rebuilding...');
  conn.sftp((err, sftp) => {
    if (err) throw err;
    sftp.fastPut(
      'e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/frontend/src/app/universities/page.tsx',
      '/www/wwwroot/way2vidyalaya.in/frontend/src/app/universities/page.tsx',
      (err) => {
        if (err) throw err;
        console.log('Page uploaded! Building...');
        const cmd = [
          'cd /www/wwwroot/way2vidyalaya.in/frontend',
          'export NEXT_PUBLIC_API_URL=https://way2vidyalaya.in/api',
          'rm -rf .next',
          'npm run build',
          'mkdir -p .next/standalone/public .next/standalone/.next/static',
          'cp -r public/* .next/standalone/public/ 2>/dev/null || true',
          'cp -r .next/static/* .next/standalone/.next/static/ 2>/dev/null || true',
          'cp .env.production .next/standalone/.env.production 2>/dev/null || true',
          'pm2 stop w2v-frontend',
          'sleep 1',
          'pm2 start w2v-frontend',
          'sleep 4',
          'echo "=== HEADERS ==="',
          'curl -s -I https://way2vidyalaya.in/universities | grep -i "cache\\|prerender\\|x-next"',
          'echo "=== BUILD ROUTES ==="',
          'cat /tmp/build_routes.txt 2>/dev/null || true'
        ].join(' && ');
        
        conn.exec(cmd, (err, stream) => {
          if (err) throw err;
          let out = '';
          stream.on('close', (code) => {
            fs.writeFileSync('final_rebuild.txt', out);
            console.log('Exit code:', code);
            console.log('Last 500:', out.slice(-500));
            conn.end();
          }).on('data', d => { out += d; process.stdout.write('.'); })
            .stderr.on('data', d => { out += d; });
        });
      }
    );
  });
}).connect(config);
