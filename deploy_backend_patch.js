const { Client } = require('ssh2');
const fs = require('fs');

const config = {
  host: '103.109.181.40',
  port: 22,
  username: 'root',
  password: 'UgTQwNbLuIBJ6lF'
};

const content = fs.readFileSync('e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/backend/src/server.js', 'utf8');

const conn = new Client();
conn.on('ready', () => {
  conn.exec('cat > /www/wwwroot/way2vidyalaya.in/backend/src/server.js && pm2 restart w2v-backend', (err, stream) => {
    if (err) throw err;
    stream.on('close', (code) => {
      console.log('Deployed and restarted backend. Code:', code);
      conn.end();
    });
    // Write the content to the remote cat command
    stream.write(content);
    stream.end();
  });
}).connect(config);
