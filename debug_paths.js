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
    console.log('--- Debugging Paths ---');
    console.log('ls -la ~:', await runCommand('ls -la ~'));
    console.log('ls -la ~/.nvm:', await runCommand('ls -la ~/.nvm').catch(() => 'no .nvm dir'));
    console.log('ls -l /usr/local/bin/node:', await runCommand('ls -l /usr/local/bin/node').catch(() => 'no /usr/local/bin/node'));
    console.log('ls -l /usr/bin/node:', await runCommand('ls -l /usr/bin/node').catch(() => 'no /usr/bin/node'));
    
    // Check if we can run node by full path
    console.log('/usr/local/bin/node -v:', await runCommand('/usr/local/bin/node -v').catch(e => 'FAIL: ' + e.message));
    console.log('/usr/bin/node -v:', await runCommand('/usr/bin/node -v').catch(e => 'FAIL: ' + e.message));

  } catch (e) {
    console.error('Error:', e);
  } finally {
    conn.end();
  }
}).on('error', (err) => {
  console.error('SSH Error:', err);
}).connect(config);
