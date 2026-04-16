const { Client } = require('ssh2');
const fs = require('fs');

const conn = new Client();

// University data: ID -> name initials for SVG generation
const universities = [
  { id: '5863f503-e037-4bd3-ab5e-9c77aacdd293', name: 'ETH Zurich', initials: 'ETH' },
  { id: '7bf26dc2-81cb-4c63-ac84-8b1bd4727cab', name: 'Harvard University', initials: 'HU' },
  { id: 'bf39d7e8-ec4b-42f7-9653-74429f8f673e', name: 'IIT Bombay', initials: 'IIT' },
  { id: '18f39e73-2baa-4952-a09a-22e93612a6d7', name: 'NUS Singapore', initials: 'NUS' },
  { id: '2dca6d45-8f40-4d89-a44e-a82586d583fa', name: 'TU Munich', initials: 'TUM' },
  { id: 'da71010c-fea9-4152-8c13-eedde97b82ce', name: 'U Melbourne', initials: 'UM' },
  { id: '7f87ed69-2d41-47d0-9abf-101b64a90af8', name: 'U Oxford', initials: 'OX' },
  { id: 'db8f8aa4-88b7-4da9-9139-21e69065e0bb', name: 'U Toronto', initials: 'UT' },
];

const colors = ['#1D5D9B', '#8B1A1A', '#003366', '#006400', '#4B0082', '#8B4513', '#2F4F4F', '#800020'];

function generateSVG(initials, color) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${color};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${adjustColor(color, -30)};stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="200" height="200" rx="24" fill="url(#bg)"/>
  <text x="100" y="115" font-family="Arial,Helvetica,sans-serif" font-size="${initials.length > 2 ? '52' : '64'}" font-weight="bold" fill="white" text-anchor="middle" dominant-baseline="middle">${initials}</text>
</svg>`;
}

function adjustColor(hex, amount) {
  let r = parseInt(hex.slice(1, 3), 16) + amount;
  let g = parseInt(hex.slice(3, 5), 16) + amount;
  let b = parseInt(hex.slice(5, 7), 16) + amount;
  r = Math.max(0, Math.min(255, r));
  g = Math.max(0, Math.min(255, g));
  b = Math.max(0, Math.min(255, b));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function runCommand(conn, cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let output = '';
      stream.on('close', (code) => resolve({ output: output.trim(), code }));
      stream.on('data', (data) => { output += data; });
      stream.stderr.on('data', (data) => { output += data; });
    });
  });
}

conn.on('ready', async () => {
  let results = '';
  const log = (msg) => { results += msg + '\n'; console.log(msg); };
  
  try {
    // ============ FIX 1: CREATE MISSING LOGO SVG FILES ============
    log('\n=== STEP 1: Creating missing university logo SVGs ===');
    
    const logoDir = '/www/wwwroot/way2vidyalaya.in/backend/uploads/university-logos';
    
    for (let i = 0; i < universities.length; i++) {
      const uni = universities[i];
      const svgContent = generateSVG(uni.initials, colors[i % colors.length]);
      const filePath = `${logoDir}/${uni.id}.svg`;
      
      // Write SVG file using heredoc
      const escapedSvg = svgContent.replace(/'/g, "'\\''");
      const cmd = `echo '${escapedSvg}' > '${filePath}' && chmod 644 '${filePath}' && echo "Created: ${uni.name} -> ${uni.id}.svg"`;
      const result = await runCommand(conn, cmd);
      log(result.output);
    }
    
    // Verify the files exist
    log('\n--- Verifying logo files ---');
    for (const uni of universities) {
      const result = await runCommand(conn, `ls -la ${logoDir}/${uni.id}.svg 2>&1`);
      log(result.output);
    }
    
    // ============ FIX 2: SYNC LOCAL FRONTEND FILES AND REBUILD ============
    log('\n=== STEP 2: Updating frontend [slug] page ===');
    
    // Read the local file content
    const localSlugPath = 'e:\\Pavan projects gravity\\all projects\\htdocs\\mahesh\\way2vidyalaya\\frontend\\src\\app\\universities\\[slug]\\page.tsx';
    const localContent = fs.readFileSync(localSlugPath, 'utf8');
    
    // Write it to the server via SSH
    // Use base64 encoding to avoid shell escaping issues
    const b64Content = Buffer.from(localContent).toString('base64');
    const writeCmd = `echo '${b64Content}' | base64 -d > '/www/wwwroot/way2vidyalaya.in/frontend/src/app/universities/[slug]/page.tsx'`;
    const writeResult = await runCommand(conn, writeCmd);
    log('Updated [slug]/page.tsx: ' + writeResult.output);
    
    // Also update the universities listing page
    const localListPath = 'e:\\Pavan projects gravity\\all projects\\htdocs\\mahesh\\way2vidyalaya\\frontend\\src\\app\\universities\\page.tsx';
    const localListContent = fs.readFileSync(localListPath, 'utf8');
    const b64ListContent = Buffer.from(localListContent).toString('base64');
    const writeListCmd = `echo '${b64ListContent}' | base64 -d > '/www/wwwroot/way2vidyalaya.in/frontend/src/app/universities/page.tsx'`;
    const writeListResult = await runCommand(conn, writeListCmd);
    log('Updated universities/page.tsx: ' + writeListResult.output);
    
    // Rebuild the frontend
    log('\n=== STEP 3: Rebuilding Next.js frontend ===');
    log('Building... this may take a minute...');
    const buildResult = await runCommand(conn, 'cd /www/wwwroot/way2vidyalaya.in/frontend && npm run build 2>&1 | tail -20');
    log('Build output:\n' + buildResult.output);
    
    // Copy static files for standalone
    log('\n=== STEP 4: Copying static files for standalone ===');
    const copyResult = await runCommand(conn, 'cp -r /www/wwwroot/way2vidyalaya.in/frontend/.next/static /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/.next/ && cp -r /www/wwwroot/way2vidyalaya.in/frontend/public /www/wwwroot/way2vidyalaya.in/frontend/.next/standalone/ 2>&1');
    log('Copied static files: ' + copyResult.output);
    
    // Restart the frontend
    log('\n=== STEP 5: Restarting frontend ===');
    const restartResult = await runCommand(conn, 'pm2 restart w2v-frontend 2>&1');
    log('Frontend restart: ' + restartResult.output);
    
    // Wait for it to come up
    log('\nWaiting for frontend to start...');
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    // Verify
    log('\n=== STEP 6: Verification ===');
    const verifyLogo = await runCommand(conn, 'curl -sI https://way2vidyalaya.in/uploads/university-logos/7f87ed69-2d41-47d0-9abf-101b64a90af8.svg 2>&1 | head -5');
    log('Logo check:\n' + verifyLogo.output);
    
    const verifyApi = await runCommand(conn, 'curl -s https://way2vidyalaya.in/api/universities/university-of-oxford 2>&1 | head -100');
    log('API check (first 100 chars): ' + verifyApi.output.substring(0, 200));
    
  } catch (e) {
    log('ERROR: ' + e.message);
  }
  
  fs.writeFileSync('fix_output.txt', results);
  console.log('\n\nResults written to fix_output.txt');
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
