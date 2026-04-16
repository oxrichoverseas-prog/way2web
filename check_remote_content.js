const { Client } = require('ssh2');
const fs = require('fs');
const conn = new Client();
conn.on('ready', () => {
  let output = '';
  conn.exec('cat /www/wwwroot/way2vidyalaya.in/frontend/src/app/page.tsx | head -n 200', (err, stream) => {
    if (err) throw err;
    stream.on('close', () => {
      fs.writeFileSync('remote_page_content.txt', output);
      conn.end();
    }).on('data', data => output += data).stderr.on('data', data => output += data);
  });
}).connect({host: '103.109.181.40', port: 22, username: 'root', password: 'UgTQwNbLuIBJ6lF'});
