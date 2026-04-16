const { Client } = require('ssh2');
const fs = require('fs');

const conn = new Client();
const commands = [
  'cd /www/wwwroot/way2vidyalaya.in/backend && node execute_logos.js 2>&1',
];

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
  console.log('Connected to SSH.');
  let results = '';
  try {
    for (const cmd of commands) {
      console.log(`Executing: ${cmd}`);
      results += `\n>>> ${cmd}\n`;
      const result = await runCommand(conn, cmd);
      results += result + '\n';
    }
  } catch (e) {
    results += 'ERROR: ' + e.message + '\n';
    console.error('Failure:', e);
  }
  
  fs.writeFileSync('run_seed_output.txt', results);
  console.log('Done!');
  conn.end();
});

conn.connect({
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF',
  readyTimeout: 60000,
  keepaliveInterval: 10000
});
