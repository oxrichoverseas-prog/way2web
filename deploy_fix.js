const { Client } = require('ssh2');
const fs = require('fs');

const conn = new Client();

function runCommand(conn, cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let output = '';
      stream.on('close', () => resolve(output.trim()));
      stream.on('data', (data) => { output += data; });
      stream.stderr.on('data', (data) => { output += data; });
    });
  });
}

conn.on('ready', async () => {
  let results = '';
  const log = (msg) => { results += msg + '\n'; console.log(msg); };

  try {
    // STEP 1: Upload the updated [slug]/page.tsx
    log('=== STEP 1: Upload updated [slug]/page.tsx ===');
    const slugContent = fs.readFileSync('e:\\Pavan projects gravity\\all projects\\htdocs\\mahesh\\way2vidyalaya\\frontend\\src\\app\\universities\\[slug]\\page.tsx', 'utf8');
    const b64 = Buffer.from(slugContent).toString('base64');
    
    // Write in chunks to avoid command line length limits
    const chunkSize = 50000;
    const chunks = [];
    for (let i = 0; i < b64.length; i += chunkSize) {
      chunks.push(b64.slice(i, i + chunkSize));
    }
    
    // Write first chunk
    await runCommand(conn, `echo '${chunks[0]}' > /tmp/slug_page_b64.txt`);
    // Append remaining chunks
    for (let i = 1; i < chunks.length; i++) {
      await runCommand(conn, `echo '${chunks[i]}' >> /tmp/slug_page_b64.txt`);
    }
    // Decode and write to target
    await runCommand(conn, `cat /tmp/slug_page_b64.txt | tr -d '\\n' | base64 -d > '/www/wwwroot/way2vidyalaya.in/frontend/src/app/universities/[slug]/page.tsx'`);
    
    // Verify
    const verifyLine = await runCommand(conn, 'grep "cache.*no-store" /www/wwwroot/way2vidyalaya.in/frontend/src/app/universities/\\[slug\\]/page.tsx');
    log('Verified cache fix: ' + verifyLine);
    
    // STEP 2: Upload the updated universities/page.tsx  
    log('\n=== STEP 2: Upload updated universities/page.tsx ===');
    const listContent = fs.readFileSync('e:\\Pavan projects gravity\\all projects\\htdocs\\mahesh\\way2vidyalaya\\frontend\\src\\app\\universities\\page.tsx', 'utf8');
    const b64list = Buffer.from(listContent).toString('base64');
    const listChunks = [];
    for (let i = 0; i < b64list.length; i += chunkSize) {
      listChunks.push(b64list.slice(i, i + chunkSize));
    }
    await runCommand(conn, `echo '${listChunks[0]}' > /tmp/list_page_b64.txt`);
    for (let i = 1; i < listChunks.length; i++) {
      await runCommand(conn, `echo '${listChunks[i]}' >> /tmp/list_page_b64.txt`);
    }
    await runCommand(conn, `cat /tmp/list_page_b64.txt | tr -d '\\n' | base64 -d > '/www/wwwroot/way2vidyalaya.in/frontend/src/app/universities/page.tsx'`);
    log('Universities listing page updated');
    
    // STEP 3: Verify logo files still exist
    log('\n=== STEP 3: Verify logo files ===');
    const logoCheck = await runCommand(conn, 'ls -la /www/wwwroot/way2vidyalaya.in/backend/uploads/university-logos/7f87ed69-2d41-47d0-9abf-101b64a90af8.svg');
    log('Logo file check: ' + logoCheck);
    
    // STEP 4: Reload nginx to pick up new logo files
    log('\n=== STEP 4: Reload nginx ===');
    const nginxReload = await runCommand(conn, 'nginx -s reload 2>&1');
    log('Nginx reload: ' + (nginxReload || 'OK'));
    
    // STEP 5: Rebuild frontend
    log('\n=== STEP 5: Rebuild frontend ===');
    const buildResult = await runCommand(conn, 'cd /www/wwwroot/way2vidyalaya.in/frontend && npm run build 2>&1 | tail -25');
    log('Build:\n' + buildResult);
    
    // STEP 6: Copy static files to standalone
    log('\n=== STEP 6: Copy static files ===');
    await runCommand(conn, 'cp -r /www/wwwroot/way2vidyalaya.in/frontend/.next/static /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/.next/');
    await runCommand(conn, 'cp -r /www/wwwroot/way2vidyalaya.in/frontend/public /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/');
    log('Static files copied');
    
    // STEP 7: Restart frontend
    log('\n=== STEP 7: Restart frontend ===');
    await runCommand(conn, 'pm2 restart w2v-frontend');
    log('Frontend restarted');
    
    // Wait for startup
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    // STEP 8: Verify
    log('\n=== STEP 8: Verification ===');
    
    // Check logo is accessible
    const logoHttpCheck = await runCommand(conn, 'curl -s -o /dev/null -w "%{http_code}" https://way2vidyalaya.in/uploads/university-logos/7f87ed69-2d41-47d0-9abf-101b64a90af8.svg');
    log('Logo HTTP status: ' + logoHttpCheck);
    
    // Check API
    const apiCheck = await runCommand(conn, 'curl -s -o /dev/null -w "%{http_code}" https://way2vidyalaya.in/api/universities/university-of-oxford');
    log('API HTTP status: ' + apiCheck);
    
    // Check the SSR rendering
    const ssrCheck = await runCommand(conn, 'curl -s http://127.0.0.1:3000/universities/university-of-oxford 2>&1 | grep -c "Loading university"');
    log('SSR shows Loading state: ' + ssrCheck);
    
    const ssrNotFound = await runCommand(conn, 'curl -s http://127.0.0.1:3000/universities/university-of-oxford 2>&1 | grep -c "University Not Found"');
    log('SSR shows Not Found (should be 0): ' + ssrNotFound);
    
  } catch (e) {
    log('ERROR: ' + e.message + '\n' + e.stack);
  }
  
  fs.writeFileSync('deploy_output.txt', results);
  console.log('\nResults written to deploy_output.txt');
  conn.end();
});

conn.on('error', (err) => {
  console.error('SSH Error:', err.message);
});

conn.connect({
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF',
});
