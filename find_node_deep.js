const { Client } = require('ssh2');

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
      stream.on('close', (code) => {
          if (code !== 0 && !output) resolve('ERROR_CODE_' + code);
          else resolve(output.trim());
      });
      stream.on('data', (data) => { output += data; });
      stream.stderr.on('data', (data) => { output += data; });
    });
  });
}

conn.on('ready', async () => {
  console.log('Connected to SSH.');
  try {
    console.log('--- Searching for Node ---');
    console.log('ls -F /opt/alt/:');
    const altDir = await runCommand('ls -F /opt/alt/');
    console.log(altDir);
    
    // Check for common versions
    const versions = ['16', '18', '20', '22'];
    for (const v of versions) {
        const path = `/opt/alt/nodejs${v}/usr/bin/node`;
        const exists = await runCommand(`ls ${path}`);
        if (!exists.includes('No such file')) {
            console.log(`FOUND ${v}: ${path}`);
            const ver = await runCommand(`${path} -v`);
            console.log(`Version: ${ver}`);
        }
    }

  } catch (e) {
    console.error('Error:', e);
  } finally {
    conn.end();
  }
}).on('error', (err) => {
  console.error('SSH Error:', err);
}).connect(config);
