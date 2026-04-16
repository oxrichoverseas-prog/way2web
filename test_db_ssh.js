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
    const dbName = 'u615253054_way2';
    const dbUser = 'u615253054_way2';
    const dbPass = 'REzcDHbz#U$_8q3';
    
    // Test mysql command
    console.log('Testing MySQL connection...');
    const result = await runCommand(`mysql -u ${dbUser} -p'${dbPass}' -h localhost -e "select 1 as success;" ${dbName}`);
    console.log('MySQL Output:', result);

  } catch (e) {
    console.error('Error:', e);
  } finally {
    conn.end();
  }
}).on('error', (err) => {
  console.error('SSH Error:', err);
}).connect(config);
