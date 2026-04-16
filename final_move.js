const { Client } = require('ssh2');

const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'REzcDHbz#U$_8q3'
};

const conn = new Client();
const base = '/home/u615253054/domains/way2vidyalaya.in';

async function runCommand(cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let output = '';
      stream.on('close', (code) => resolve(output.trim()));
      stream.on('data', (data) => { output += data; });
      stream.stderr.on('data', (data) => { output += data; });
    });
  });
}

conn.on('ready', async () => {
  console.log('Connected to SSH.');
  try {
    // 1. Clear public_html (except index.html for now)
    console.log('Setting up public_html...');
    await runCommand(`rm -rf ${base}/public_html/*`);
    
    // 2. Move frontend contents to public_html
    console.log('Moving frontend to public_html...');
    await runCommand(`cp -r ${base}/frontend/* ${base}/public_html/`);
    await runCommand(`cp -r ${base}/frontend/.* ${base}/public_html/ 2>/dev/null || true`);

    // 3. Move backend to domains/way2vidyalaya.in/api (better name)
    console.log('Renaming backend to api...');
    await runCommand(`rm -rf ${base}/api && mv ${base}/backend ${base}/api`);

    // 4. Verification
    console.log('New public_html content:');
    console.log(await runCommand(`ls -la ${base}/public_html`));

    console.log('New home content:');
    console.log(await runCommand('ls -la /home/u615253054'));

  } catch (e) {
    console.error('Error:', e);
  } finally {
    conn.end();
  }
}).on('error', (err) => {
  console.error('SSH Error:', err);
}).connect(config);
