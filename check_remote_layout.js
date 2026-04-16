const { Client } = require('ssh2');
const fs = require('fs');
const conn = new Client();
conn.on('ready', () => {
  let output = '';
  conn.exec(`
    echo "--- /frontend ---"
    ls -la /www/wwwroot/way2vidyalaya.in/frontend
    echo "--- /frontend/src ---"
    ls -la /www/wwwroot/way2vidyalaya.in/frontend/src || echo "No src"
    echo "--- /frontend/frontend ---"
    ls -la /www/wwwroot/way2vidyalaya.in/frontend/frontend || echo "No frontend"
    echo "--- /frontend/frontend/src ---"
    ls -la /www/wwwroot/way2vidyalaya.in/frontend/frontend/src || echo "No frontend/src"
  `, (err, stream) => {
    if (err) throw err;
    stream.on('close', () => {
      fs.writeFileSync('remote_layout.txt', output);
      conn.end();
    }).on('data', data => output += data).stderr.on('data', data => output += data);
  });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
