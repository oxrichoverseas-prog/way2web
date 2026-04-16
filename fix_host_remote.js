const { Client } = require('ssh2');
const conn = new Client();

function exec(cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let out = '';
      stream.on('data', d => out += d.toString());
      stream.stderr.on('data', d => out += d.toString());
      stream.on('close', () => resolve(out));
    });
  });
}

(async () => {
  await new Promise((resolve, reject) => {
    conn.on('ready', resolve).on('error', reject)
      .connect({ host: '193.168.193.175', port: 65002, username: 'u615253054', password: 'Softurecs@123' });
  });

  const PUB = '/home/u615253054/domains/way2vidyalaya.in/public_html';
  
  const fixScript = `
const fs = require('fs');

function replaceInFile(filePath) {
    if (!fs.existsSync(filePath)) return;
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Replace baseUrl generation
    if (content.includes('const base = \`\${req.protocol}://\${req.get(') || content.includes('const base = \`\${req.protocol}://\${req.get(\"host\")}\`;')) {
        content = content.replace(/const base = \`\\$\\{req\\.protocol\\}:\\/\\/\\$\\{req\\.get\\('host'\\)\\}\`;/g, "const base = 'https://way2vidyalaya.in';");
        content = content.replace(/const base = \`\\$\\{req\\.protocol\\}:\\/\\/\\$\\{req\\.get\\(\"host\"\\)\\}\`;/g, "const base = 'https://way2vidyalaya.in';");
        fs.writeFileSync(filePath, content, 'utf8');
        console.log('Fixed ' + filePath);
    }
}

const uController = '${PUB}/api/src/controllers/universityController.js';
const cController = '${PUB}/api/src/controllers/courseController.js'; 
const aController = '${PUB}/api/src/controllers/adminController.js';

replaceInFile(uController);
if(fs.existsSync('${PUB}/api/src/controllers')) {
    const files = fs.readdirSync('${PUB}/api/src/controllers');
    for(const file of files) {
        replaceInFile('${PUB}/api/src/controllers/' + file);
    }
}
`;

  // Use base64 to avoid escaping issues
  const b64 = Buffer.from(fixScript).toString('base64');
  await exec(`echo "${b64}" | base64 -d > ${PUB}/fix_host.js`);
  
  console.log(await exec(`/opt/alt/alt-nodejs22/root/usr/bin/node ${PUB}/fix_host.js`));

  console.log('\n=== RESTARTING BACKEND ===');
  // I will use ssh shell to restart the backend to be safe since it works
  conn.end();
  
})().catch(err => { console.error('Error:', err.message); conn.end(); });
