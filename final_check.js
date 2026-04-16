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
          resolve({ code, output: output.trim() });
      });
      stream.on('data', (data) => { output += data; });
      stream.stderr.on('data', (data) => { output += data; });
    });
  });
}

conn.on('ready', async () => {
  console.log('Connected.');
  try {
    const list = await runCommand('ls -R /home/u615253054/domains/way2vidyalaya.in');
    console.log('Files:', list.output);
  } catch (e) {
    console.error(e);
  } finally {
    conn.end();
  }
}).on('error', console.error).connect(config);
