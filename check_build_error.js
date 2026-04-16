const { Client } = require('ssh2');
const fs = require('fs');
const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const conn = new Client();
conn.on('ready', () => {
  const cmd = `cd /www/wwwroot/way2vidyalaya.in/frontend && npm run build > /tmp/build_log.txt 2>&1; cat /tmp/build_log.txt`;
  conn.exec(cmd, (err, stream) => {
    if (err) throw err;
    let data = '';
    stream.on('data', d => data += d.toString());
    stream.stderr.on('data', d => data += d.toString());
    stream.on('close', () => {
      fs.writeFileSync('remote_build_log.txt', data, 'utf8');
      console.log('Saved to remote_build_log.txt (' + data.length + ' bytes)');
      console.log('--- LAST 2000 CHARS ---');
      console.log(data.slice(-2000));
      conn.end();
    });
  });
}).connect(config);
