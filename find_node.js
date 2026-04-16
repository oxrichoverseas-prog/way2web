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
      stream.on('close', () => resolve(output.trim()));
      stream.on('data', (data) => { output += data; });
      stream.stderr.on('data', (data) => { output += data; });
    });
  });
}

conn.on('ready', async () => {
  console.log('Connected to SSH.');
  try {
    console.log('--- Environment ---');
    console.log('Path:', await runCommand('echo $PATH'));
    console.log('Whereis node:', await runCommand('whereis node'));
    console.log('Which node:', await runCommand('which node').catch(() => 'not found'));
    
    console.log('--- Directory Structure ---');
    console.log('Content of domains/way2vidyalaya.in/:');
    console.log(await runCommand('ls -la domains/way2vidyalaya.in/'));
    
    console.log('Checking for common node paths...');
    const commonPaths = [
      '/usr/local/bin/node',
      '/usr/bin/node',
      '/opt/alt/php81/usr/bin/node', // Some panels put it in weird places
      '~/.nvm/nvm.sh'
    ];
    for (const p of commonPaths) {
      const exists = await runCommand(`ls ${p}`).then(() => 'EXISTS').catch(() => 'NOT FOUND');
      console.log(`${p}: ${exists}`);
    }

  } catch (e) {
    console.error('Error:', e);
  } finally {
    conn.end();
  }
}).on('error', (err) => {
  console.error('SSH Error:', err);
}).connect(config);
