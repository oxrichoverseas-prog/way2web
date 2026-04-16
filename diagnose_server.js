const { Client } = require('ssh2');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

function runCmd(conn, cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let out = '';
      stream.on('data', d => out += d);
      stream.stderr.on('data', d => out += '[STDERR] ' + d);
      stream.on('close', () => resolve(out.trim()));
    });
  });
}

async function main() {
  const conn = new Client();
  
  conn.on('ready', async () => {
    console.log('=== CONNECTED ===\n');
    
    // 1. Check Nginx config
    console.log('--- 1. NGINX CONFIG ---');
    const nginxConf = await runCmd(conn, 'cat /www/server/panel/vhost/nginx/way2vidyalaya.in.conf');
    console.log(nginxConf);
    
    // 2. Check if logo files exist for the 8 universities in DB
    console.log('\n--- 2. CHECK SPECIFIC LOGO FILES ---');
    const ids = [
      '18f39e73-2baa-4952-a09a-22e93612a6d7',
      '2dca6d45-8f40-4d89-a44e-a82586d583fa',
      '5863f503-e037-4bd3-ab5e-9c77aacdd293',
      '7bf26dc2-81cb-4c63-ac84-8b1bd4727cab',
      '7f87ed69-2d41-47d0-9abf-101b64a90af8',
      'bf39d7e8-ec4b-42f7-9653-74429f8f673e',
      'da71010c-fea9-4152-8c13-eedde97b82ce',
      'db8f8aa4-88b7-4da9-9139-21e69065e0bb'
    ];
    for (const id of ids) {
      const res = await runCmd(conn, `ls -la /www/wwwroot/way2vidyalaya.in/backend/uploads/university-logos/${id}.svg 2>&1`);
      console.log(`  ${id}.svg: ${res.includes('No such') ? 'MISSING' : 'EXISTS'} (${res.substring(0, 80)})`);
    }
    
    // 3. Count total files in university-logos
    console.log('\n--- 3. TOTAL FILES IN LOGOS DIR ---');
    const count = await runCmd(conn, 'ls /www/wwwroot/way2vidyalaya.in/backend/uploads/university-logos/ | wc -l');
    console.log(`  Total files: ${count}`);
    
    // 4. Check curl for a logo URL directly from server
    console.log('\n--- 4. CURL TEST FOR LOGO ---');
    const curlLogo = await runCmd(conn, 'curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1/uploads/university-logos/7f87ed69-2d41-47d0-9abf-101b64a90af8.svg');
    console.log(`  HTTP status via localhost: ${curlLogo}`);
    
    // 5. Check curl for API
    console.log('\n--- 5. CURL TEST FOR API ---');
    const curlApi = await runCmd(conn, 'curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:5000/api/universities/university-of-oxford');
    console.log(`  API status: ${curlApi}`);
    
    // 6. Check PM2 processes
    console.log('\n--- 6. PM2 STATUS ---');
    const pm2 = await runCmd(conn, 'pm2 list');
    console.log(pm2);
    
    // 7. Check frontend slug page
    console.log('\n--- 7. FRONTEND SLUG PAGE ---');
    const slugPage = await runCmd(conn, 'head -30 /www/wwwroot/way2vidyalaya.in/frontend/src/app/universities/\\[slug\\]/page.tsx');
    console.log(slugPage);
    
    // 8. Check frontend api.ts
    console.log('\n--- 8. FRONTEND API.TS ---');
    const apiTs = await runCmd(conn, 'cat /www/wwwroot/way2vidyalaya.in/frontend/src/lib/api.ts');
    console.log(apiTs);

    console.log('\n=== DIAGNOSIS COMPLETE ===');
    conn.end();
  });
  
  conn.connect(config);
}

main().catch(console.error);
