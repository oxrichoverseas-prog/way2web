const { Client } = require('ssh2');
const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};
const conn = new Client();
conn.on('ready', () => {
  conn.exec(`cd /www/wwwroot/way2vidyalaya.in/frontend && npm run build > build_output.log 2>&1 || true && cat build_output.log`, (err, stream) => {
    if (err) throw err;
    let data = '';
    stream.on('close', (code) => {
      console.log(data);
      conn.end();
    }).on('data', d => data += d);
    stream.stderr.on('data', d => data += d);
  });
}).connect(config);
