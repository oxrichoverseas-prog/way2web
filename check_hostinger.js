const { Client } = require('ssh2');
const fs = require('fs');

const config = {
  host: '193.168.193.175',
  port: 65002,
  username: 'u615253054',
  password: 'REzcDHbz#U$_8q3'
};

const conn = new Client();

function runCommand(cmd) {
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
  console.log('Connected to SSH.');
  try {
    const whoami = await runCommand('whoami');
    console.log('User:', whoami);
    const pwd = await runCommand('pwd');
    console.log('Home:', pwd);
    const ls = await runCommand('ls -la');
    console.log('Files:', ls);
    const nodeVersion = await runCommand('node -v');
    console.log('Node version:', nodeVersion);
    const npmVersion = await runCommand('npm -v');
    console.log('NPM version:', npmVersion);
    const pm2Version = await runCommand('pm2 -v').catch(() => 'pm2 not found');
    console.log('PM2 version:', pm2Version);
    
    // Check for domains directory
    const domains = await runCommand('ls -F ~/domains/').catch(() => 'no domains dir');
    console.log('Domains:', domains);

    const publicHtml = await runCommand('ls -F ~/public_html/').catch(() => 'no public_html dir');
    console.log('Public HTML:', publicHtml);

  } catch (e) {
    console.error('Error:', e);
  } finally {
    conn.end();
  }
}).on('error', (err) => {
  console.error('SSH Error:', err);
}).connect(config);
